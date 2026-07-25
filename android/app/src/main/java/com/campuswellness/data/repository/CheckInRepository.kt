package com.campuswellness.data.repository

import com.campuswellness.data.model.CheckInResult
import com.campuswellness.data.model.CheckInSubmission
import com.campuswellness.data.model.Question
import com.campuswellness.data.remote.CheckInApi
import javax.inject.Inject
import javax.inject.Singleton

sealed class CheckInState {
    data object Idle : CheckInState()
    data object Loading : CheckInState()
    data class QuestionsLoaded(val questions: List<Question>) : CheckInState()
    data class Completed(val result: CheckInResult) : CheckInState()
    data class HistoryLoaded(val history: List<CheckInResult>) : CheckInState()
    data class Error(val message: String) : CheckInState()
}

@Singleton
class CheckInRepository @Inject constructor(
    private val checkInApi: CheckInApi
) {
    suspend fun getQuestions(): CheckInState {
        return try {
            val questions = checkInApi.getQuestions()
            CheckInState.QuestionsLoaded(questions)
        } catch (e: Exception) {
            CheckInState.Error(e.message ?: "Failed to load questions")
        }
    }

    suspend fun submitCheckIn(submission: CheckInSubmission): CheckInState {
        return try {
            val result = checkInApi.submitCheckIn(submission)
            CheckInState.Completed(result)
        } catch (e: Exception) {
            CheckInState.Error(e.message ?: "Failed to submit check-in")
        }
    }

    suspend fun getHistory(): CheckInState {
        return try {
            val history = checkInApi.getHistory()
            CheckInState.HistoryLoaded(history)
        } catch (e: Exception) {
            CheckInState.Error(e.message ?: "Failed to load history")
        }
    }
}
