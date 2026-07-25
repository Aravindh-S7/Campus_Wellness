package com.campuswellness.ui.resources

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.campuswellness.data.model.SelfHelpResource
import com.campuswellness.data.remote.ResourceApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ResourceViewModel @Inject constructor(
    private val resourceApi: ResourceApi
) : ViewModel() {

    private val _resources = MutableStateFlow<List<SelfHelpResource>>(emptyList())
    val resources: StateFlow<List<SelfHelpResource>> = _resources.asStateFlow()

    private val _selectedResource = MutableStateFlow<SelfHelpResource?>(null)
    val selectedResource: StateFlow<SelfHelpResource?> = _selectedResource.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private val _selectedTag = MutableStateFlow<String?>(null)
    val selectedTag: StateFlow<String?> = _selectedTag.asStateFlow()

    init {
        loadResources()
    }

    fun loadResources(tag: String? = null) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = if (tag != null) {
                    resourceApi.getResourcesByTag(tag)
                } else {
                    resourceApi.getResources()
                }
                _resources.value = result
            } catch (e: Exception) {
                _resources.value = emptyList()
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun loadExamResources() {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                _resources.value = resourceApi.getResources(examMode = true)
            } catch (e: Exception) {
                _resources.value = emptyList()
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun selectTag(tag: String?) {
        _selectedTag.value = tag
        if (tag != null) loadResources(tag) else loadResources()
    }

    fun selectResource(resource: SelfHelpResource) {
        _selectedResource.value = resource
    }

    fun clearSelection() {
        _selectedResource.value = null
    }
}
