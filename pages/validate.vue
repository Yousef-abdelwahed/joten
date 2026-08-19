<template>
    <div>
        <main>
            
            <div class="container">
                <h1 class="mb-5">validate page</h1>

                <FormInput 
                    v-model:modelValue="phone" 
                    name="phone" 
                    type="number"
                    :label="$t('Auth.mobile_number')" 
                    :placeholder="$t('Auth.mobile_number')" 
                    :validation-schema="validationSchema.phoneNumber"
                />

                <FormInput 
                    name="fullName" 
                    type="email"
                    :label="$t('Auth.email')" 
                    :placeholder="$t('Auth.email')" 
                    :validation-schema="validationSchema.email"
                />

                <FormInput 
                v-model:modelValue="fullname" 
                    name="fullName" 
                    type="text"
                    :label="$t('validation.fullName')" 
                    :placeholder="$t('validation.fullName')" 
                    :validation-schema="validationSchema.fullname"
                />

                <button @click="submit">submit</button>

            </div>
            

    
        </main>
    </div>
</template>

<script setup>

definePageMeta({
    titleKey: "Titles.validate",
});

import { useI18n } from 'vue-i18n';
const { t } = useI18n();
const phone = ref(null);
const text = ref(null);
const fullname = ref(null);

const submit = () => {

}
const { phoneNumber, email, fullName } = useValidationSchema();
const validationSchema = {
  phoneNumber: phoneNumber(),
  email: email(),
  fullname: fullName(),
};

</script>
