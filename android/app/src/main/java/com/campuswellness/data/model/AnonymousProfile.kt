package com.campuswellness.data.model

import com.google.gson.annotations.SerializedName

data class AnonymousProfile(
    val id: String = "",
    @SerializedName("display_name") val displayName: String = "",
    @SerializedName("avatar_url") val avatarUrl: String = "",
    @SerializedName("gender_preference") val genderPreference: String = "",
    @SerializedName("year_of_study") val yearOfStudy: String = "",
    val department: String = "",
    @SerializedName("hostel_status") val hostelStatus: String = "",
    @SerializedName("created_at") val createdAt: String = ""
)
