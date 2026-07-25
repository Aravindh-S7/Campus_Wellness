package com.campuswellness.ui.chat

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.campuswellness.data.local.TokenManager
import com.campuswellness.data.model.ChatMessage
import com.campuswellness.data.model.ChatSession
import com.campuswellness.data.remote.ChatApi
import com.campuswellness.socket.SocketManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject
import javax.inject.Inject

@HiltViewModel
class ChatViewModel @Inject constructor(
    private val chatApi: ChatApi,
    private val socketManager: SocketManager,
    private val tokenManager: TokenManager
) : ViewModel() {

    private val _sessions = MutableStateFlow<List<ChatSession>>(emptyList())
    val sessions: StateFlow<List<ChatSession>> = _sessions.asStateFlow()

    private val _activeSession = MutableStateFlow<ChatSession?>(null)
    val activeSession: StateFlow<ChatSession?> = _activeSession.asStateFlow()

    private val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _isConnected = MutableStateFlow(false)
    val isConnected: StateFlow<Boolean> = _isConnected.asStateFlow()

    private val _isQueued = MutableStateFlow(false)
    val isQueued: StateFlow<Boolean> = _isQueued.asStateFlow()

    private val _isOtherTyping = MutableStateFlow(false)
    val isOtherTyping: StateFlow<Boolean> = _isOtherTyping.asStateFlow()

    private val _flagWarning = MutableStateFlow<String?>(null)
    val flagWarning: StateFlow<String?> = _flagWarning.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private var currentSessionId: String? = null

    init {
        setupSocketCallbacks()
    }

    private fun setupSocketCallbacks() {
        socketManager.setOnConnectionChanged { connected ->
            _isConnected.value = connected
        }

        socketManager.onSessionMatched = { data ->
            val sessionId = data.optString("sessionId")
            _isQueued.value = false
            if (sessionId.isNotEmpty()) {
                currentSessionId = sessionId
                loadMessages(sessionId)
            }
        }

        socketManager.onSessionQueued = { _ ->
            _isQueued.value = true
        }

        socketManager.onNewMessage = { data ->
            val message = ChatMessage(
                id = data.optString("id", System.currentTimeMillis().toString()),
                sessionId = data.optString("sessionId", ""),
                senderAnonymousId = data.optString("senderAnonymousId", ""),
                content = data.optString("content", ""),
                flagged = data.optBoolean("flagged", false),
                flagReasons = data.opt("flagReasons"),
                createdAt = data.optString("createdAt", "")
            )
            val current = _messages.value.toMutableList()
            current.add(message)
            _messages.value = current
        }

        socketManager.onTypingIndicator = { data ->
            val isTyping = data.optBoolean("isTyping", false)
            _isOtherTyping.value = isTyping
        }

        socketManager.onSessionEnded = { _ ->
            _isQueued.value = false
            _isOtherTyping.value = false
            currentSessionId?.let { loadSessions() }
        }

        socketManager.onFlaggedMessage = { data ->
            _flagWarning.value = data.optString("reason", "A message has been flagged for review.")
        }
    }

    fun ensureConnected() {
        if (!socketManager.isConnected()) {
            val token = tokenManager.getToken()
            socketManager.connect(token = token)
        }
    }

    fun requestSession() {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val response = chatApi.requestSession()
                val sessionId = response["sessionId"] as? String
                if (sessionId != null) {
                    currentSessionId = sessionId
                    socketManager.joinSession(sessionId)
                }
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to request session", e)
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun loadSessions() {
        viewModelScope.launch {
            try {
                _sessions.value = chatApi.getMySessions()
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to load sessions", e)
            }
        }
    }

    fun loadMessages(sessionId: String) {
        currentSessionId = sessionId
        viewModelScope.launch {
            try {
                _messages.value = chatApi.getMessages(sessionId)
                socketManager.joinSession(sessionId)
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to load messages", e)
            }
        }
    }

    fun sendMessage(sessionId: String, content: String) {
        if (content.isBlank()) return
        socketManager.sendMessage(sessionId, content)
    }

    fun sendTyping(sessionId: String) {
        socketManager.sendTyping(sessionId)
    }

    fun endSession(sessionId: String) {
        viewModelScope.launch {
            try {
                socketManager.endSession(sessionId)
                chatApi.endSession(sessionId)
                _activeSession.value = null
                loadSessions()
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to end session", e)
            }
        }
    }

    fun submitFeedback(sessionId: String, rating: Int, wasHelpful: Boolean) {
        viewModelScope.launch {
            try {
                chatApi.submitFeedback(
                    sessionId,
                    com.campuswellness.data.model.SessionFeedback(rating, wasHelpful)
                )
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to submit feedback", e)
            }
        }
    }

    fun flagSession(sessionId: String) {
        viewModelScope.launch {
            try {
                chatApi.escalateSession(sessionId)
                socketManager.flagSession(sessionId)
            } catch (e: Exception) {
                Log.e("ChatVM", "Failed to flag session", e)
            }
        }
    }

    fun dismissFlagWarning() {
        _flagWarning.value = null
    }

    override fun onCleared() {
        super.onCleared()
        socketManager.onSessionMatched = null
        socketManager.onSessionQueued = null
        socketManager.onNewMessage = null
        socketManager.onTypingIndicator = null
        socketManager.onSessionEnded = null
        socketManager.onFlaggedMessage = null
    }
}
