package com.campuswellness.ui.checkin

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.campuswellness.data.model.CheckInResult
import com.campuswellness.data.model.CheckInSubmission
import com.campuswellness.data.remote.CheckInApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CheckInViewModel @Inject constructor(
    private val checkInApi: CheckInApi
) : ViewModel() {

    private val _submitting = MutableStateFlow(false)
    val submitting: StateFlow<Boolean> = _submitting

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    fun submitCheckIn(
        submission: CheckInSubmission,
        onSuccess: (CheckInResult) -> Unit
    ) {
        viewModelScope.launch {
            _submitting.value = true
            _error.value = null
            try {
                val result = checkInApi.submitCheckIn(submission)
                CheckInResultHolder.store(result)
                onSuccess(result)
            } catch (e: Exception) {
                _error.value = e.message ?: "Failed to submit check-in"
            } finally {
                _submitting.value = false
            }
        }
    }
}
