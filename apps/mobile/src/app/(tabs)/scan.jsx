import { tabBar } from '@nuti/design-system'
import { wakingHint } from '@nuti/shared'
import { useNuti, useSlow } from '@nuti/shared/react'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as ImagePicker from 'expo-image-picker'
import { useIsFocused, useRouter } from 'expo-router'
import { Camera, Flashlight, FlashlightOff, Image as ImageIcon, RotateCcw } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button, EmptyState, IconButton, Input, Row, Screen, Text } from '../../components/ui/index.js'
import { useAction } from '../../hooks/useAction.js'
import { haptics } from '../../services/feedback.js'

function Review({ photo, onRetake }) {
  const { recognizeText } = useNuti()
  const router = useRouter()
  const { busy, run } = useAction()
  const waking = useSlow(busy)
  const active = useRef(true)
  const [text, setText] = useState('')
  // reading, found, empty (ảnh không có chữ), manual (chưa có dịch vụ nhận dạng), failed
  const [status, setStatus] = useState('reading')

  const read = async () => {
    setStatus('reading')
    const { ok, result } = await run(() => recognizeText(photo.base64))
    if (!active.current) return
    if (ok && result) setText(result)
    setStatus(!ok ? 'failed' : result ? 'found' : result === null ? 'manual' : 'empty')
  }
  useEffect(() => {
    active.current = true
    read()
    return () => { active.current = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const hint = {
    reading: waking ? wakingHint : 'Đang đọc chữ trong ảnh...',
    found: 'Kiểm tra lại chữ nhận được trước khi dịch.',
    empty: 'Không tìm thấy chữ trong ảnh. Bạn có thể tự gõ hoặc chụp lại gần hơn.',
    manual: 'Chưa có dịch vụ nhận dạng chữ. Hãy gõ câu bạn thấy trong ảnh để dịch.',
    failed: 'Chưa đọc được chữ trong ảnh. Bạn có thể thử lại hoặc tự gõ.',
  }[status]
  return (
    <Screen tab title="Văn bản trong ảnh" action={<IconButton icon={RotateCcw} label="Chụp lại" onPress={onRetake} />}>
      <Image source={{ uri: photo.uri }} accessibilityLabel="Ảnh vừa chọn" resizeMode="contain" style={{ width: '100%', height: 240, borderRadius: 16, backgroundColor: '#0F172A' }} />
      <Text accessibilityLiveRegion="polite">{hint}</Text>
      {status === 'failed' && <Button variant="secondary" icon={RotateCcw} title="Đọc lại ảnh" onPress={read} />}
      <Input multiline editable={!busy} value={text} onChangeText={setText} accessibilityLabel="Văn bản cần dịch" placeholder="Văn bản tiếng Anh" />
      <Button title="Dịch văn bản" loading={busy} disabled={!text.trim()} onPress={() => router.push({ pathname: '/translate', params: { text: text.trim() } })} />
    </Screen>
  )
}

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions()
  const { busy, run } = useAction()
  const insets = useSafeAreaInsets()
  const focused = useIsFocused()
  const camera = useRef(null)
  const [ready, setReady] = useState(false)
  const [torch, setTorch] = useState(false)
  const [photo, setPhoto] = useState(null)

  const show = (image) => { if (image) setPhoto({ uri: image.uri, base64: image.base64 }) }
  const capture = () => { haptics.tap(); return run(async () => show(await camera.current.takePictureAsync({ base64: true, quality: 0.6 }))) }
  const choose = () => run(async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.6 })
    if (!picked.canceled) show(picked.assets[0])
  })
  const retake = () => { setPhoto(null); setReady(false) }

  if (photo) return <Review key={photo.uri} photo={photo} onRetake={retake} />
  if (!permission) return <Screen tab title="Quét chữ" />
  if (!permission.granted) {
    return (
      <Screen tab title="Quét chữ">
        <EmptyState mood="hello" title="Dịch chữ ngay trước mắt bạn" description="Cho phép Nuti dùng camera để chụp biển báo, thực đơn hoặc trang sách.">
          <Button icon={Camera} title={permission.canAskAgain ? 'Cho phép dùng camera' : 'Mở cài đặt để cấp quyền'} onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()} />
          <Button variant="secondary" icon={ImageIcon} title="Chọn ảnh có sẵn" loading={busy} onPress={choose} />
        </EmptyState>
      </Screen>
    )
  }
  return (
    <View style={{ flex: 1, backgroundColor: '#020617' }}>
      {focused && <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} onCameraReady={() => setReady(true)} />}
      <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: insets.top + 16, paddingBottom: insets.bottom + tabBar.clearance + 8, paddingHorizontal: 24 }}>
        <Text align="center" weight="semibold" color="#FFFFFF" style={{ alignSelf: 'center', backgroundColor: 'rgba(2,6,23,0.65)', borderRadius: 99, paddingHorizontal: 16, paddingVertical: 8 }}>Đưa văn bản vào giữa khung</Text>
        <View pointerEvents="none" style={{ height: 220, borderRadius: 20, borderWidth: 2, borderColor: '#93C5FD' }} />
        <Row style={{ justifyContent: 'space-around' }}>
          <IconButton icon={ImageIcon} label="Chọn ảnh có sẵn" color="#FFFFFF" disabled={busy} onPress={choose} style={{ backgroundColor: 'rgba(2,6,23,0.65)', width: 52, height: 52 }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Chụp ảnh" disabled={busy || !ready} onPress={capture} style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 5, borderColor: '#FFFFFF', padding: 5, opacity: busy || !ready ? 0.5 : 1 }}><View style={{ flex: 1, borderRadius: 33, backgroundColor: '#FFFFFF' }} /></Pressable>
          <IconButton icon={torch ? Flashlight : FlashlightOff} label={torch ? 'Tắt đèn' : 'Bật đèn'} color="#FFFFFF" onPress={() => setTorch(!torch)} style={{ backgroundColor: 'rgba(2,6,23,0.65)', width: 52, height: 52 }} />
        </Row>
      </View>
    </View>
  )
}
