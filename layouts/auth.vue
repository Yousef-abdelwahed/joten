<template>
  <section>
    <div class="container">
      <div class="auth-layout">
        <CommonWaveShape />
        <div>
            <slot />
        </div>
      </div>
      <div class="AuthLang">
        <GlobalLang />
      </div>
    </div>
  </section>
</template>

