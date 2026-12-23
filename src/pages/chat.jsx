import "../style/ChatRoom.css";
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import socket from '../socket'
import * as chatService from '../services/chat'
import { useAuth } from '../context/AuthContext'

function Chat() {
  const { roomId } = useParams();
  return <ChatRoom key={roomId} roomId={roomId} />;
}

function ChatRoom({ roomId }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [isConnected, setIsConnected] = useState(socket.connected)
  const [formData, setFormData] = useState('')
  const [roomIdInput, setRoomIdInput] = useState('')
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
    if (!roomId) return

    let isMounted = true

    const handleConnect = () => {
      console.log('Connected to chat: ', socket.id)
      setIsConnected(true)
      socket.emit('join chat room', roomId, (joinResult) => {
        if (joinResult.error) {
          setError(joinResult.error)
          setIsConnected(false)
        }
      })
    }

    const handleDisconnect = () => {
      console.log('Disconnected from chat')
      setIsConnected(false)
    }

    const handleChatMessage = (newMessage) => {
      setMessages((previousMessages) => {
        if (previousMessages.some((message) => message.id === newMessage.id)) {
          return previousMessages
        }
        return [...previousMessages, newMessage]
      })
    }

    const handleConnectError = (connectError) => {
      setError(connectError.message)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('chat message', handleChatMessage)
    socket.on('connect_error', handleConnectError)
    socket.auth = { token: localStorage.getItem('token') }

    socket.connect()

    // Load saved messages and merge them with any messages received live.
    chatService.index(roomId)
      .then((savedMessages) => {
        if (isMounted) {
          setMessages((liveMessages) => {
            const messagesById = new Map(savedMessages.map((message) => [message.id, message]))
            liveMessages.forEach((message) => messagesById.set(message.id, message))
            return [...messagesById.values()]
          })
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.response?.data?.err || loadError.message)
        }
      })

    return () => {
      isMounted = false
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('chat message', handleChatMessage)
      socket.off('connect_error', handleConnectError)
      socket.disconnect()
    }
  }, [roomId])

    const handleChange = (event) => {
    setFormData(event.target.value)
  }

    const handleRoomIdChange = (event) => {
    setRoomIdInput(event.target.value)
  }

    const handleSelectRoom = (event) => {
    event.preventDefault()
    const selectedRoomId = roomIdInput.trim()
    if (selectedRoomId) {
      navigate(`/chat/${selectedRoomId}`)
    }
  }

    const handleSubmit = async (event) => {
    event.preventDefault()

    const text = formData.trim()
    if (!text || isSubmitting) {
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const newMessage = await chatService.create(roomId, text)
      setMessages((previousMessages) => {
        if (previousMessages.some((message) => message.id === newMessage.id)) {
          return previousMessages
        }
        return [...previousMessages, newMessage]
      })
      setFormData('')
    } catch (submitError) {
      setError(
        submitError.response?.data?.err ||
        submitError.response?.data?.message ||
        submitError.message ||
        'Unable to send message. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="chat-room-page">
      <header className="chat-room-header">
        <div>
          <h1>{roomId ? 'Chat room' : 'Open a chat'}</h1>
          {roomId && <p>{isConnected ? 'Connected' : 'Connecting...'}</p>}
        </div>
      </header>

      <main className="chat-room-messages">
        {error && <p className="chat-room-error" role="alert">{error}</p>}
        {roomId && (
          <div className="chat-room-message-list" aria-live="polite">
            {messages.length === 0 ? (
              <p className="chat-room-empty">No messages yet. Start the conversation.</p>
            ) : (
              messages.map((message) => {
                const isOwnMessage = message.userId === user?._id
                const initial = message.fullName?.trim()?.charAt(0)?.toUpperCase() || '?'

                return (
                  <article
                    className={`chat-room-message ${
                      isOwnMessage ? 'chat-room-message--mine' : 'chat-room-message--other'
                    }`}
                    key={message.id}
                  >
                    <div className="chat-room-message-avatar" aria-hidden="true">
                      {message.avatar ? (
                        <img src={message.avatar} alt="" />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </div>
                    <div className="chat-room-message-content">
                      <p className="chat-room-message-author">
                        {message.fullName || 'User'}
                      </p>
                      <p>{message.text}</p>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        )}
      </main>

      {roomId ? (
        <form className="chat-room-composer" onSubmit={handleSubmit}>
          <input
            required
            type="text"
            value={formData}
            onChange={handleChange}
            placeholder="Write a message..."
            aria-label="Write a message"
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'SENDING...' : 'SEND'}
          </button>
        </form>
      ) : (
        <form className="chat-room-composer" onSubmit={handleSelectRoom}>
          <input
            required
            type="text"
            id="room-id-input"
            value={roomIdInput}
            onChange={handleRoomIdChange}
            placeholder="Enter a room ID"
            aria-label="Room ID"
          />
          <button type="submit">OPEN CHAT</button>
        </form>
      )}
    </section>
  );
}

export default Chat;
