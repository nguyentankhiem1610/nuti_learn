import AsyncStorage from '@react-native-async-storage/async-storage'
import { assistantNotice, assistantSuggestions, getAssistantReply } from '@nuti/shared'
import { useNuti } from '@nuti/shared/react'
import { useRouter } from 'expo-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Image, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fontFamily } from '../ui/index.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'

const SIZE = 64
const KEY = 'nuti:assistant-position'
const image = require('../../../assets/nuti-assistant.png')
const routes = {
  '/app/flashcards': '/flashcards',
  '/app/courses': '/courses',
  '/app/exercises': '/exercises',
  '/app/dictionary': '/(tabs)/dictionary',
  '/app/translate': '/translate',
}

function fit({ x, y }, bounds) {
  return {
    x: Math.max(8, Math.min(x, Math.max(8, bounds.width - SIZE - 8))),
    y: Math.max(bounds.top + 8, Math.min(y, Math.max(bounds.top + 8, bounds.height - bounds.bottom - SIZE - 8))),
  }
}

export function FloatingAssistant() {
  const nuti = useNuti()
  const router = useRouter()
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const window = useWindowDimensions()
  const [size, setSize] = useState({ width: window.width, height: window.height })
  const bounds = { ...size, top: insets.top, bottom: insets.bottom }
  const boundsRef = useRef(bounds)
  boundsRef.current = bounds
  const initial = () => fit({ x: size.width - SIZE - 16, y: size.height - insets.bottom - SIZE - 176 }, bounds)
  const [position, setPosition] = useState(initial)
  const positionRef = useRef(position)
  const touched = useRef(false)
  const saved = useRef(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Chào bạn! Mình giúp bạn tra từ và luyện tiếng Anh nhé.' }])
  const sending = useRef(false)
  const scroll = useRef(null)

  const move = (next) => {
    const fitted = fit(next, boundsRef.current)
    positionRef.current = fitted
    setPosition(fitted)
    return fitted
  }
  const persist = (next) => {
    saved.current = next
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {})
  }

  useEffect(() => {
    let active = true
    AsyncStorage.getItem(KEY).then((value) => {
      if (!active || touched.current || !value) return
      try {
        const parsed = JSON.parse(value)
        if (Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)) {
          saved.current = parsed
          move(parsed)
        }
      } catch { /* Dùng vị trí mặc định. */ }
    }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (saved.current || touched.current) move(positionRef.current)
    else move(initial())
  }, [size.width, size.height, insets.top, insets.bottom])

  const pan = useMemo(() => {
    let origin
    let dragging = false
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        touched.current = true
        origin = positionRef.current
        dragging = false
      },
      onPanResponderMove: (_, gesture) => {
        if (Math.hypot(gesture.dx, gesture.dy) > 5) dragging = true
        if (dragging) move({ x: origin.x + gesture.dx, y: origin.y + gesture.dy })
      },
      onPanResponderRelease: () => {
        if (dragging) persist(positionRef.current)
        else setOpen(true)
      },
      onPanResponderTerminate: () => { if (dragging) persist(positionRef.current) },
    })
  }, [])

  const send = async (value) => {
    const text = value.trim()
    if (!text || sending.current) return
    sending.current = true
    setDraft('')
    setMessages((items) => [...items, { role: 'user', text }])
    setBusy(true)
    try {
      const reply = await getAssistantReply(text, nuti, messages.slice(1))
      setMessages((items) => [...items, { role: 'assistant', ...reply }])
    } catch {
      setMessages((items) => [...items, { role: 'assistant', text: 'Mình chưa kết nối được dữ liệu. Bạn thử lại nhé.' }])
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill} onLayout={(event) => {
      const { width, height } = event.nativeEvent.layout
      if (width && height) setSize((current) => current.width === width && current.height === height ? current : { width, height })
    }}>
      <View
        {...pan.panHandlers} accessible accessibilityRole="button" accessibilityLabel="Trợ lý Nuti"
        accessibilityHint="Chạm để mở. Kéo để di chuyển." onAccessibilityTap={() => setOpen(true)}
        accessibilityActions={[{ name: 'activate', label: 'Mở trợ lý' }]}
        onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'activate') setOpen(true) }}
        style={[styles.launcher, { left: position.x, top: position.y }]}
      >
        <Image source={image} resizeMode="contain" style={styles.image} accessible={false} />
      </View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modal}>
          <Pressable accessibilityLabel="Đóng trợ lý" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
          <View style={[styles.panel, { backgroundColor: colors.surface, marginBottom: Math.max(insets.bottom, 12), maxHeight: Math.max(180, size.height - insets.top - 32) }]}>
            <View style={[styles.header, { borderColor: colors.line }]}>
              <Image source={image} style={{ width: 36, height: 36 }} resizeMode="contain" />
              <Text style={[styles.title, { color: colors.ink }]}>Trợ lý Nuti</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Đóng trợ lý" onPress={() => setOpen(false)} style={styles.action}>
                <Text style={{ color: colors.ink, fontSize: 22 }}>×</Text>
              </Pressable>
            </View>
            <ScrollView ref={scroll} style={{ flexGrow: 0 }} contentContainerStyle={styles.messages}
              keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
              {messages.map((message, index) => (
                <View key={index} style={[styles.bubble, {
                  alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: message.role === 'user' ? colors.primary : colors.sunken,
                }]}>
                  <Text style={{ color: message.role === 'user' ? colors.onPrimary : colors.ink }}>{message.text}</Text>
                  {message.link && routes[message.link.to] && <Text accessibilityRole="link" onPress={() => {
                    setOpen(false)
                    router.push(routes[message.link.to])
                  }} style={{ color: colors.primaryInk, marginTop: 6 }}>{message.link.label}</Text>}
                </View>
              ))}
              {messages.length === 1 && assistantSuggestions.map((item) => (
                <Pressable key={item} onPress={() => send(item)} style={[styles.suggestion, { borderColor: colors.line }]}>
                  <Text style={{ color: colors.primaryInk }}>{item}</Text>
                </Pressable>
              ))}
              {messages.length === 1 && nuti.askAssistant && <Text style={{ color: colors.muted, fontSize: 12 }}>{assistantNotice}</Text>}
              {busy && <Text style={{ color: colors.muted }}>Đang suy nghĩ…</Text>}
            </ScrollView>
            <View style={[styles.composer, { borderColor: colors.line }]}>
              <TextInput value={draft} onChangeText={setDraft} maxLength={500} placeholder="Nhập câu hỏi…" placeholderTextColor={colors.muted}
                accessibilityLabel="Câu hỏi cho trợ lý" returnKeyType="send" onSubmitEditing={() => send(draft)}
                style={[styles.input, { color: colors.ink, borderColor: colors.line }]} />
              <Pressable accessibilityRole="button" disabled={busy || !draft.trim()} onPress={() => send(draft)}
                style={[styles.action, { backgroundColor: colors.primary, opacity: busy || !draft.trim() ? 0.5 : 1 }]}>
                <Text style={{ color: colors.onPrimary }}>Gửi</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  launcher: { position: 'absolute', width: SIZE, height: SIZE, zIndex: 100, elevation: 8 },
  image: { width: '100%', height: '100%' },
  modal: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.35)' },
  panel: { width: '94%', borderRadius: 24, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderBottomWidth: 2 },
  title: { flex: 1, fontSize: 18, fontFamily: fontFamily('bold') },
  action: { padding: 10, borderRadius: 10 },
  messages: { padding: 14, gap: 10 },
  bubble: { maxWidth: '90%', padding: 10, borderRadius: 14 },
  suggestion: { alignSelf: 'flex-start', borderWidth: 2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 2, padding: 12 },
  input: { flex: 1, borderWidth: 2, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 8 },
})
