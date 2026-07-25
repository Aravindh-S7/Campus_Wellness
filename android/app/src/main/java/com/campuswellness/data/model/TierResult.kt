package com.campuswellness.data.model

import com.google.gson.annotations.SerializedName

data class TierResult(
    val tier: String,
    val score: Int,
    val reasoning: TierReasoning? = null
) {
    companion object {
        fun fromScore(score: Int): TierResult {
            return when {
                score <= 4 -> TierResult(
                    tier = "green",
                    score = score,
                    reasoning = TierReasoning(ruleMatched = "score_green")
                )
                score <= 8 -> TierResult(
                    tier = "amber",
                    score = score,
                    reasoning = TierReasoning(ruleMatched = "score_amber")
                )
                else -> TierResult(
                    tier = "red",
                    score = score,
                    reasoning = TierReasoning(ruleMatched = "score_red_high")
                )
            }
        }
    }
}
