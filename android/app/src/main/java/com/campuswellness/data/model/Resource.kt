package com.campuswellness.data.model

import com.google.gson.annotations.SerializedName

data class SelfHelpResource(
    val id: String,
    val title: String,
    @SerializedName("content_type") val contentType: String,
    val body: String,
    val tags: List<String> = emptyList(),
    @SerializedName("created_at") val createdAt: String = ""
)
