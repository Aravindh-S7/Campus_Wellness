package com.campuswellness.data.model

import com.google.gson.annotations.SerializedName

data class Question(
    val id: String,
    val text: String,
    val options: List<Option>,
    val instrument: String = "",
    val measures: String = ""
)

data class Option(
    val label: String,
    val value: Int
)

data class CheckInAnswer(
    @SerializedName("question_id") val questionId: String,
    val value: Int
)

data class CheckInSubmission(
    val answers: List<CheckInAnswer>,
    @SerializedName("contextTags") val contextTags: ContextTags = ContextTags()
)

data class ContextTags(
    @SerializedName("year_of_study") val yearOfStudy: String? = null,
    val department: String? = null,
    @SerializedName("hostel_status") val hostelStatus: String? = null
)

data class CheckInResponse(
    val id: String = "",
    @SerializedName("question_set") val questionSet: String = "",
    val questions: List<Question> = emptyList()
)

data class CheckInResult(
    val id: String = "",
    @SerializedName("anonymous_id") val anonymousId: String = "",
    @SerializedName("question_set") val questionSet: String = "",
    val answers: List<CheckInAnswer> = emptyList(),
    @SerializedName("total_score") val totalScore: Int = 0,
    val tier: String = "",
    @SerializedName("tier_reasoning") val tierReasoning: TierReasoning? = null,
    @SerializedName("context_tags") val contextTags: ContextTags? = null,
    @SerializedName("created_at") val createdAt: String = ""
)

data class TierReasoning(
    @SerializedName("rule_matched") val ruleMatched: String = "",
    @SerializedName("score_breakdown") val scoreBreakdown: Map<String, Int> = emptyMap()
)
