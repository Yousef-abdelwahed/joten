<template>
    <div class="nodata d-flex justify-content-center" :class="additionalClasses">
        <div class="no-data">
            <img  loading="lazy" src="@/assets/images/no-data.webp" :alt="$t('NoData.no_products') || 'No data'" class="no-data-img" width="220" height="220">
            <div class="no-data-text">{{ noData_text }}</div>
        </div>
    </div>
</template>

<script setup>
    defineProps({
        noData_text: {
            type: String,
            required: true
        },
        additionalClasses: {
            type: [String, Object, Array],
            default: ''
        },
    });
</script>

<style lang="scss" scoped>
  .no-data {
    align-items: center;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 100%;
    overflow: hidden;
    padding: 20px;
    transition: .3s;
    width: 200px;
    background-color: #fff;
    box-shadow: 0px 3px 30px rgba(0, 0, 0, 0.1019607843);
    margin: 30px 0;
    .no-data-img {
      height: 125px;
      margin-bottom: 15px;
      -o-object-fit: cover;
      object-fit: cover;
      width: 125px;

      @media screen and (max-width: 550px) {
        max-width: 160px;
      }
    }

    .no-data-text {
      color: var(--main);
      font-size: 14px;
      @media screen and (max-width: 550px) {
        font-size: 12px;
      }
    }

    &.lg {
      height: 400px;

      @media screen and (max-width: 550px) {
        height: 300px;
      }
    }

    &.sm {
      .no-data-img {
        max-width: 180px;

        @media screen and (max-width: 550px) {
          max-width: 140px;
        }
      }

      .no-data-text {
        font-size: 13px;
      }
    }
  }
</style>
