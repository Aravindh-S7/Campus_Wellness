package com.campuswellness.socket

import android.util.Log
import io.socket.client.IO
import io.socket.client.Socket
import org.json.JSONObject
import java.net.URISyntaxException
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class SocketManager @Inject constructor() {

    private var socket: Socket? = null
    private val tag = "SocketManager"

    // Legacy callbacks for backward compat
    private var onMessageReceived: ((JSONObject) -> Unit)? = null
    private var onConnectionChanged: ((Boolean) -> Unit)? = null

    // Typed callbacks
    var onSessionMatched: ((JSONObject) -> Unit)? = null
    var onSessionQueued: ((JSONObject) -> Unit)? = null
    var onNewMessage: ((JSONObject) -> Unit)? = null
    var onTypingIndicator: ((JSONObject) -> Unit)? = null
    var onSessionEnded: ((JSONObject) -> Unit)? = null
    var onFlaggedMessage: ((JSONObject) -> Unit)? = null

    fun connect(baseUrl: String = "http://10.0.2.2:3001", token: String? = null) {
        try {
            val options = IO.Options.builder()
                .setReconnection(true)
                .setReconnectionAttempts(5)
                .setReconnectionDelay(1000)
                .apply {
                    if (token != null) {
                        setAuth(mapOf("token" to token))
                    }
                }
                .build()

            socket = IO.socket(baseUrl, options)

            socket?.on(Socket.EVENT_CONNECT) {
                Log.d(tag, "Connected to server")
                onConnectionChanged?.invoke(true)
            }

            socket?.on(Socket.EVENT_DISCONNECT) {
                Log.d(tag, "Disconnected from server")
                onConnectionChanged?.invoke(false)
            }

            socket?.on(Socket.EVENT_CONNECT_ERROR) { args ->
                Log.e(tag, "Connection error: ${args.firstOrNull()}")
                onConnectionChanged?.invoke(false)
            }

            // Legacy message listener
            socket?.on("message") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.d(tag, "Message received: $data")
                    onMessageReceived?.invoke(data)
                }
            }

            // Peer chat event listeners
            socket?.on("session_matched") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.d(tag, "Session matched: $data")
                    onSessionMatched?.invoke(data)
                }
            }

            socket?.on("session_queued") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.d(tag, "Session queued: $data")
                    onSessionQueued?.invoke(data)
                }
            }

            socket?.on("new_message") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.d(tag, "New message: $data")
                    onNewMessage?.invoke(data)
                    onMessageReceived?.invoke(data)
                }
            }

            socket?.on("typing_indicator") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    onTypingIndicator?.invoke(data)
                }
            }

            socket?.on("session_ended") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.d(tag, "Session ended: $data")
                    onSessionEnded?.invoke(data)
                }
            }

            socket?.on("flagged_message") { args ->
                val data = args.firstOrNull() as? JSONObject
                if (data != null) {
                    Log.w(tag, "Flagged message: $data")
                    onFlaggedMessage?.invoke(data)
                }
            }

            socket?.connect()
            Log.d(tag, "Attempting connection to $baseUrl")
        } catch (e: URISyntaxException) {
            Log.e(tag, "Invalid URI: ${e.message}")
        }
    }

    fun disconnect() {
        socket?.disconnect()
        socket?.off()
        socket = null
        Log.d(tag, "Disconnected")
    }

    fun requestSession() {
        emit("request_session", JSONObject())
    }

    fun joinSession(sessionId: String) {
        emit("join_session", JSONObject().apply {
            put("sessionId", sessionId)
        })
    }

    fun sendMessage(sessionId: String, content: String) {
        emit("send_message", JSONObject().apply {
            put("sessionId", sessionId)
            put("content", content)
        })
    }

    fun sendTyping(sessionId: String) {
        emit("typing", JSONObject().apply {
            put("sessionId", sessionId)
        })
    }

    fun endSession(sessionId: String) {
        emit("end_session", JSONObject().apply {
            put("sessionId", sessionId)
        })
    }

    fun flagSession(sessionId: String) {
        emit("flag_session", JSONObject().apply {
            put("sessionId", sessionId)
        })
    }

    fun setOnline(isOnline: Boolean) {
        emit("set_online", JSONObject().apply {
            put("isOnline", isOnline)
        })
    }

    private fun emit(event: String, data: JSONObject) {
        if (socket?.connected() == true) {
            socket?.emit(event, data)
            Log.d(tag, "Emitted: $event")
        } else {
            Log.w(tag, "Cannot emit $event - not connected")
        }
    }

    fun isConnected(): Boolean = socket?.connected() == true

    // Backward compat
    fun setOnMessageReceived(listener: (JSONObject) -> Unit) {
        onMessageReceived = listener
    }

    fun setOnConnectionChanged(listener: (Boolean) -> Unit) {
        onConnectionChanged = listener
    }
}
