<template>
  <div class="form-group">
    <label :for="name" class="mb-2" :style="{ color: labelColor }">{{ label }}</label>
    <span v-if="subLabel" class="sub-label ms-1" :style="{ color: subLabelColor }">{{ subLabel }}</span>
    <div class="input-wrapper">

      <template v-if="readonly">
        <div class="position-relative">
          <input 
            :value="value"
            :type="type" 
            :name="name"
            readonly
            class="main_input"
          />
          <img v-if="icon" :src="icon" alt="icon" class="input-icon position-absolute top-50" :class="localeDir" />
        </div>
      </template>

      <template v-else>
        <Field
          v-model="modelValue"
          :name="name"
          :type="type"
          :placeholder="placeholder"
          :rules="validationSchema"
          validate-on-input
          v-slot="{ field, errorMessage }"
        >
          <div class="position-relative">
            <input 
              v-bind="field"
              :type="type" 
              :name="name" 
              :placeholder="placeholder" 
              class="main_input"
              :class="{ 'is-invalid': errorMessage }"
            />
            <img v-if="icon" :src="icon" alt="icon" class="input-icon position-absolute top-50" :class="localeDir" />
          </div>
    
          <!-- Display validation error message -->
          <p v-if="errorMessage" class="error-message mt-1 ms-3 text-danger" :class="localeDir">{{ errorMessage }}</p>
        </Field>
      </template>
      
    </div>
  </div>
</template>

<script setup>

import { Field } from 'vee-validate';
import * as yup from 'yup';


const props = defineProps({
  type: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: false
  },
  subLabel: {
    type: String,
    required: false
  },
  labelColor: {
    type: String,
    required: false
  },
  subLabelColor: {
    type: String,
    required: false,
    default: '#AEAEAE'
  },
  placeholder: {
    type: String,
    required: false
  },
  icon: {
    type: String,
    required: false
  },
  inputHeight: {
    type: String,
    default: '64px'
  },
  borderRadius: {
    type: String,
    default: '32px'
  },
  inputFontSize: {
    type: String,
    required: false
  },
  inputColor: {
    type: String,
    required: false
  },
  borderColor: {
    type: String,
    required: false
  },
  inputFontWeight: {
    type: String,
    required: false
  },
  inputBgColor: {
    type: String,
    default: '#F0F0F0'
  },
  readonly: {
    type: Boolean,
    required: false,
    default: false,
  },
  value: {
    type: String,
    required: false
  },
  validationSchema: { type: Function, required: true },
})

const { t } = useI18n({ useScope: 'global' });
import { useI18n } from 'vue-i18n';

const { locale } = useI18n();

const localeDir = computed(() => {
  return locale.value === 'en' ? 'ltr' : 'rtl';
})

const modelValue = defineModel('modelValue')
</script>

