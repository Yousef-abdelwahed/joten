<template>
    <div class="form-group">
      <label v-if="label" class="label">{{ label }}</label>
      <div class="d-flex justify-content-center align-items-center dropdown_card special-custom">
        <div class="hasicon" v-if="hasIcon">
          <i :class="`fas ${icon} select-icon`"></i>
        </div>
        <MultiSelect
          :modelValue="modelValue"
          @update:modelValue="handleChange"
          :options="options"
          optionLabel="name"
          display="chip"
          :placeholder="placeholder"
          :maxSelectedLabels="maxSelectedLabels"
          class="custom-dropdown w-100"
        />
      </div>
    </div>
  </template>
  
  <script setup>
  
  const props = defineProps({
    modelValue: {
      type: [Array, String, Object, Number, null],
      default: () => []
    },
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
    }
  })
  
  const emit = defineEmits(['update:modelValue', 'change'])
  
  const handleChange = (value) => {
    emit('change', value)
    emit('update:modelValue', value)
  }
  </script>
  