<template>
    <div class="form-group">
        <label v-if="label" class="label">{{ label }}</label>
        <div class="d-flex justify-content-center align-items-center dropdown_card special-custom">
            <div class="hasicon" v-if="hasIcon">
                <i :class="`fas ${icon} select-icon`"></i>
            </div>
            <Dropdown 
                v-model="internalValue"
                optionLabel="name" 
                :optionValue="props.optionValue"
                display="chip"
                :options="options" 
                :placeholder="placeholder"
                :maxSelectedLabels="maxSelectedLabels" 
                class="custom-dropdown"
                @change="handleChange"
                :disabled="disabled"
                ref="dropdownRef"
            >
                <!-- Custom footer template for the button -->
                <template #footer v-if="showButton">
                    <div class="dropdown-button-container">
                        <button 
                            type="button"
                            class="custom-btn"
                            @click.stop="handleButtonClick"
                            :disabled="buttonDisabled"
                        >
                            {{ buttonText }}
                        </button>
                    </div>
                </template>
            </Dropdown>
        </div>
    </div>
</template>

<script setup>

    const props = defineProps({
        options: {
            type: Array,
            required: true
        },
        placeholder: {
            type: String,
            required: true
        },
        label: {
            type: String,
            default: ''
        },
        maxSelectedLabels: {
            type: Number,
            default: null
        },
        hasIcon: {
            type: Boolean,
            default: false
        },
        icon: {
            type: String,
            default: 'fa-venus-mars'
        },
        modelValue: {
            type: [Number, String, Array],
            default: null,
        },
        disabled: {
            type: Boolean,
            default: false
        },
        optionValue: { 
            type: String,  
            default: null 
        },
        // Button related props
        showButton: {
            type: Boolean,
            default: false
        },
        buttonText: {
            type: String,
            default: ''
        },
        buttonIcon: {
            type: String,
            default: ''
        },
        buttonDisabled: {
            type: Boolean,
            default: false
        }
    });

    const emit = defineEmits(['update:modelValue', 'change', 'button-click']);

    // Ref for the dropdown component
    const dropdownRef = ref(null);

    const internalValue = computed({
        get() { return props.modelValue },
        set(val) { emit('update:modelValue', val) }
    })

    const handleChange = (event) => {
        if (props.disabled) return  
        emit('change', event.value);
        emit('update:modelValue', event.value);
    }

    const handleButtonClick = () => {
        // Close the dropdown when button is clicked
        if (dropdownRef.value) {
            dropdownRef.value.hide();
        }
        emit('button-click');
    }

    // Hide dropdown on scroll to prevent scroll issues (only when showButton is true)
    onMounted(() => {
        // Only apply scroll fix when showButton is enabled
        if (props.showButton) {
            const handleScroll = () => {
                if (dropdownRef.value) {
                    dropdownRef.value.hide();
                }
            }

            window.addEventListener('scroll', handleScroll);
            
            onUnmounted(() => {
                window.removeEventListener('scroll', handleScroll);
            });
        }
    })

</script>

<style lang="scss" scoped>
.custom-btn {
    font-family: 'main_font', sans-serif !important;
}
.dropdown-button-container {
    padding: 12px;
    border-top: 1px solid #e9ecef;
    background-color: #f8f9fa;
    position: sticky;
    bottom: 0;
    z-index: 10;
}

.dropdown-action-btn {
    background: linear-gradient(135deg, var(--main, #007bff) 0%, #0056b3 100%);
    color: white;
    border: none;
    padding: 10px 16px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover:not(:disabled) {
        background: linear-gradient(135deg, #0056b3 0%, #004085 100%);
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
    }
    
    &:active:not(:disabled) {
        transform: translateY(0);
        box-shadow: 0 2px 4px rgba(0, 123, 255, 0.3);
    }
    
    &:disabled {
        background: #6c757d;
        cursor: not-allowed;
        opacity: 0.6;
    }
    
    i {
        font-size: 12px;
    }
}

// Ensure the footer is properly positioned within PrimeVue dropdown
:deep(.p-dropdown-panel) {
    .p-dropdown-items-wrapper {
        position: relative;
    }
    
    .dropdown-button-container {
        background: white;
        border-top: 1px solid #dee2e6;
        margin: 0;
        border-radius: 0 0 6px 6px;
    }
}
</style>
