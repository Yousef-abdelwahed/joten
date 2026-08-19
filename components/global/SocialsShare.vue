<script setup>
import instagram from "@/assets/images/instgram.svg";
import whatsapp from "@/assets/images/whatsapp.svg";
import twitter from "@/assets/images/twitter.svg";
import facebook from "@/assets/images/facebook.svg";

const props = defineProps({
  iconClass: {
    type: Boolean,
    default: false,
  },
});

const PageUrl = ref('');
const instagramUrl = "https://www.instagram.com/arabianpaints.sa/";

onMounted(async () => {
  PageUrl.value = window.location.href.toString();
});

</script>

<template>

  <div class="social_ gap-3" :class="iconClass ? 'icon-class' : 'contact-icon'">

    <ClientOnly>
      <SocialShare v-for="network in ['facebook', 'twitter']" :key="network" :url="PageUrl"
        :network="network" :styled="false" :label="false" class="p-4 rounded-none" />
      <a :href="instagramUrl" target="_blank" rel="noopener noreferrer" class="social-share-button social-share-button--instagram" aria-label="Instagram">
        <img :src="instagram" alt="instagram" />
      </a>
      <SocialShare :url="PageUrl" network="whatsapp" :styled="false" :label="false" class="p-4 rounded-none" />
    </ClientOnly>


  </div>

</template>

<style lang="scss">
:where(.social-share-button__icon) {
  color: var(--main-bg);
}

.contact-icon {
  justify-content: center;

  a {
    background-color: transparent !important;
  }


  .social-share-button {
    border: 1px solid #ddd;
    padding: 9px !important;
    border-radius: 50%;
    transition: all 0.3s ease-in-out !important;
  }

  .social-share-button--facebook {
    background-color: #3b5998;
    color: #fff !important;
  }

  .social-share-button--linkedin {
    background-color: #0077b5;
    color: #fff !important;
  }

  .social-share-button--twitter {
    background-color: #1da1f2;
    color: #fff !important;
  }

  .social-share-button--instagram {
    background: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    img {
      width: 24px;
      height: 24px;
    }
  }

  .social-share-button--email {
    background-color: #6a6a6a;
    color: #fff !important;
  }

  .social-share-button--whatsapp {
    background-color: #25D366;
    color: #fff;
  }

  .copy-text {
    border: 1px solid #ddd;
    padding: 12px !important;
    border-radius: 50%;
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    &:hover {
      background-color: #ddd;
    }

    i {
      font-size: 17px !important;
    }
  }

  .show-done {
    width: 120px;
    text-align: center;
    color: #fff;
    background: #000;
    border-radius: 8px;
    padding: 10px 2px;
    position: absolute;
    top: -40px;
    right: -40px;
    font-size: 12px;
    z-index: 999;
  }
}

.social-share-button {
  &:not(:last-child) {
    margin-inline-end: 10px;
  }
}
</style>
