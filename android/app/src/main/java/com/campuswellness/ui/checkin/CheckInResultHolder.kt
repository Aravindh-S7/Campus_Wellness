package com.campuswellness.ui.checkin

import com.campuswellness.data.model.CheckInResult

/**
 * Simple in-memory holder for the server-issued check-in result.
 * The CheckInScreen writes the result after backend scoring,
 * and CheckInResultScreen reads it to display the server-issued tier.
 * This ensures the app NEVER computes tiers locally.
 */
object CheckInResultHolder {
    var lastResult: CheckInResult? = null
        private set

    fun store(result: CheckInResult) {
        lastResult = result
    }

    fun consume(): CheckInResult? {
        val result = lastResult
        lastResult = null
        return result
    }
}
