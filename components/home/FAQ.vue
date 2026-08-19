<template>
    <section>
        <div class="container">
            <div class="row accordion accordion-flush mb-5" id="accordionFlushExample" v-if="!loading">
                
                <div class="col-12 col-md-6 mb-bottom aos-init aos-animate" v-for="item in FAQ" :key="item.id" data-aos="fade-up"
                data-aos-anchor-placement="center-bottom">
                    <div class="accordion-item" >
                        <h2 class="accordion-header">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" :data-bs-target="'#flush-collapseOne' + item.id" aria-expanded="false" :aria-controls="'flush-collapseOne' + item.id">
                                <span>{{ item.question }}</span>
                            </button>
                        </h2>
                        <div :id="'flush-collapseOne' + item.id" class="accordion-collapse collapse" data-bs-parent="#accordionFlushExample">
                            <div class="accordion-body">
                                {{ item.answer }}
                            </div>
                        </div>
                    </div>
                </div>
    
            </div>
            
            <div class="accordFaq justify-content-between mt-5" v-if="loading && !FAQ.length">
                <div class="mb-4 d-flex alighn-items-center justify-content-between layout-Faq" v-for="i in 4" :key="i">
                    <Skeleton width="70%" height=".7rem" class="small"></Skeleton>
                    <Skeleton width="5%" height=".4rem" class="small"></Skeleton>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
    defineProps({
    loading: {
        type: Boolean,
        required: true
    },
    FAQ: {
        type: Array,
        required: true,
        default: () => []
    }
});
</script>


<style lang="scss" scoped>

.accordion-flush {
    margin-bottom: 100px;
  @media (max-width: 800px) {
    margin-bottom: 60px;
  }
  @media (max-width: 550px) {
    margin-bottom: 40px;
  }
}

.mb-bottom {
    margin-bottom: 40px;
}

.accordion-header {
    border: none !important;
    border-radius: 5px !important;
    overflow: hidden !important;
}

.accordion-collapse {
    margin-top: 15px;
    background: #F1F0FA;
    border-radius: 5px !important;
}

.accordFaq {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
    gap: 15px;
    margin-bottom: 15px;
    font-family: 'main_font' !important;
    font-size: 14px !important;
    @media (max-width: 550px) {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    }
}

.accordion-button {
    background-color: #F1F0FA;
    border: none;
    padding: 20px 15px;
    &:focus {
        box-shadow: none;
    }
}

.accordion-item {
    border: none;
    overflow: hidden;
    &:not(:last-child) {
        margin-bottom: 15px;
    }
}

.accordion-button::after {
    transform: rotate(0deg);
   background-image: url('@/assets/images/collapse-arrow.svg') !important;
   width: 20px;
   height: 20px;
   margin-right: 0;
   margin-inline-start: auto;
}

.accordion-button:not(.collapsed)::after {
    transform: rotate(180deg);
}

.accordion-button:not(.collapsed) {
    background-color: #F1F0FA;
}

.layout-Faq {
    background-color: var(--wh);
    box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.10);
    border-radius: 10px;
    margin-bottom: 30px;
    padding: 18px;
}
</style>