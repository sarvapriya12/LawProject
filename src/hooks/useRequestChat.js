'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthContext'

export function useRequestChat(requestId) {
  const { user, profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])

  const [request, setRequest] = useState(null)
  const [room, setRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const loadChat = useCallback(async () => {
    if (!user || !requestId) return

    setLoading(true)
    setError('')

    const { data: req, error: reqError } = await supabase
      .from('requests')
      .select('id, user_id, lawyer_id, status, subject')
      .eq('id', requestId)
      .single()

    if (reqError || !req) {
      setError('Request not found.')
      setLoading(false)
      return
    }

    const isParticipant = req.user_id === user.id || req.lawyer_id === user.id
    if (!isParticipant) {
      setError('You are not authorized to access this chat.')
      setLoading(false)
      return
    }

    setRequest(req)

    const { data: existingRoom, error: roomFetchError } = await supabase
      .from('chat_rooms')
      .select('id, request_id, user_id, lawyer_id')
      .eq('request_id', requestId)
      .maybeSingle()

    if (roomFetchError) {
      setError(roomFetchError.message)
      setLoading(false)
      return
    }

    let activeRoom = existingRoom

    if (!activeRoom) {
      const { data: inserted, error: roomInsertError } = await supabase
        .from('chat_rooms')
        .insert({
          request_id: req.id,
          user_id: req.user_id,
          lawyer_id: req.lawyer_id,
        })
        .select('id, request_id, user_id, lawyer_id')
        .single()

      if (roomInsertError) {
        // If another participant created the room first, fetch it and continue.
        if (roomInsertError.code === '23505') {
          const { data: racedRoom, error: racedRoomError } = await supabase
            .from('chat_rooms')
            .select('id, request_id, user_id, lawyer_id')
            .eq('request_id', requestId)
            .single()

          if (racedRoomError || !racedRoom) {
            setError(racedRoomError?.message || roomInsertError.message)
            setLoading(false)
            return
          }

          activeRoom = racedRoom
        } else {
          setError(roomInsertError.message)
          setLoading(false)
          return
        }
      } else {
        activeRoom = inserted
      }
    }

    setRoom(activeRoom)

    const { data: msgData, error: msgError } = await supabase
      .from('chat_messages')
      .select('id, room_id, request_id, sender_id, receiver_id, content, created_at')
      .eq('room_id', activeRoom.id)
      .order('created_at', { ascending: true })

    if (msgError) {
      setError(msgError.message)
      setLoading(false)
      return
    }

    setMessages(msgData || [])
    setLoading(false)
  }, [supabase, user, requestId])

  useEffect(() => {
    loadChat()
  }, [loadChat])

  useEffect(() => {
    if (!room?.id) return

    const channel = supabase
      .channel(`request-chat:${room.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${room.id}`,
        },
        payload => {
          setMessages(prev => {
            const exists = prev.some(m => m.id === payload.new.id)
            if (exists) return prev
            return [...prev, payload.new]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, room?.id])

  const sendMessage = useCallback(async (text) => {
    const content = text?.trim()
    if (!content || !room || !request || !user) return

    const receiverId = request.user_id === user.id ? request.lawyer_id : request.user_id

    setSending(true)
    setError('')

    const { error: sendError } = await supabase
      .from('chat_messages')
      .insert({
        room_id: room.id,
        request_id: request.id,
        sender_id: user.id,
        receiver_id: receiverId,
        content,
      })

    if (sendError) setError(sendError.message)
    setSending(false)
  }, [supabase, room, request, user])

  return {
    user,
    profile,
    request,
    room,
    messages,
    loading,
    sending,
    error,
    sendMessage,
  }
}
