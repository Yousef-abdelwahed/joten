<template>
    <input
      :class="[customClass, IsMultible ? 'multiple-input' : 'single-input']"
      type="file"
      :multiple="IsMultible"
      ref="deleteVal"
      :name="name"
      :accept="acceptedFiles"
      @change="handleFileChange" />
    <div :class="IsMultible ? 'multiple-images' : 'single-image'">
      <TransitionGroup name="image-list" tag="div" class="images-container">
        <div
          class="uploaded-block"
          v-for="(image, index) in uploadedImages"
          :key="index"
        >
          <img
            v-if="acceptedFiles == 'image/*'"
            :src="image.url"
            alt="Uploaded Image"
          />
          <div v-else-if="acceptedFiles == 'application/*'">
            <p>{{ image.file.name }}</p>
            pdf text
          </div>
          <button type="button" class="remove-btn" @click="removeImage(index)" v-if="isDelete">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </TransitionGroup>
    </div>
</template>

<script>

export default {

  props: {
  acceptedFiles: {
    type: [Array, Object], // حسب نوع البيانات المتوقعة، يمكن أن يكون Array أو Object
    default: () => []
  },
  name: {
    type: String,
    default: ''
  },
  IsMultible: {
    type: Boolean,
    default: false
  },
  customProp: {
    type: String,
    default: ''
  },
  newImages: {
    type: Array,
    default: () => []
  },
  customClass: {
    type: String,
    default: ''
  },
  isDelete: {
    type: Boolean,
    default: true
  }
},
  data() {
    return {
      uploadedImages: [],
    //   acceptedFiles: "application/*",
    };
  },

  methods: {
    handleFileChange(event) {
      let selectedFiles = event.target.files;

      if (this.validateImageSize(selectedFiles)) {
        if(this.IsMultible) {
          for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const imageUrl = URL.createObjectURL(file);
            this.uploadedImages.push({ url: imageUrl, file });
          }
          // Emit array of files for multiple images
          this.$emit("uploaded-images-updated", this.uploadedImages.map(img => img.file));
        } else {
          const file = selectedFiles[0];
          const imageUrl = URL.createObjectURL(file);
          this.uploadedImages = [{ url: imageUrl, file }];
          // Emit single file for single image
          this.$emit("uploaded-images-updated", this.uploadedImages[0].file);
        }
      } else {
        console.log('Image size exceeds the maximum limit');
      }
      event.target.value = null;
    },

    validateImageSize(files) {
      const maxSizeInBytes = 20 * 1024 * 1024; // 20MB

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > maxSizeInBytes) {
          return false; // Image size exceeds the maximum limit
        }
      }

  return true; // All images are within the size limit
},
    
    removeImage(index) {
      // Remove the image from the uploadedImages array
      this.$emit("remove-image", this.uploadedImages[index]);
      this.uploadedImages.splice(index, 1);
      this.$emit("uploaded-images-updated", this.uploadedImages);
      console.log(this.uploadedImages, "from remove")
      this.$refs.deleteVal.value = null;
    },
  },
  

    watch: {
    newImages(newVal) {
      if (newVal) {
        this.uploadedImages = [{ url: newVal, file: null }];
      }
    },
  },
  
};

</script>

<style lang="scss">
  .input_auth {
      width: 130px;
      height: 130px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 3px solid #FFFFFF;
      border-radius: 50%;
      position: relative;
      input[type="file"] {
        width: 100%;
        height: 100%;
        position: absolute;
        opacity: 0;
        overflow: hidden;
        cursor: pointer;
      }
      .uploaded-block {
        position: absolute;
        margin: 0;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #fff;
        }
      }
  }

  .multiple-images {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    
    .images-container {
      margin-top: 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      width: 100%;
    }

    .uploaded-block {
      position: relative;
      width: 100px;
      height: 100px;
      border-radius: 10px;
      overflow: hidden;
      transition: all 0.3s ease;
      will-change: transform, opacity;

      &::before {
        content: "";
        position: absolute;
        width: 100%;
        height: 100%;
        background-color: hsl(0deg 1% 21% / 25%);
        transition: opacity 0.3s ease;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
        object-fit: cover;
      }
    }

    .remove-btn {
      position: absolute;
      transform: none !important;
      top: 5px;
      left: 5px !important;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: var(--main);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        transform: scale(1.1) !important;
      }
    }
  }

  // Transition animations
  .image-list-move, 
  .image-list-enter-active,
  .image-list-leave-active {
    transition: all 0.3s ease;
  }

  .image-list-enter-from {
    opacity: 0;
    transform: scale(0.6);
  }

  .image-list-leave-to {
    opacity: 0;
    transform: scale(0.6);
  }

  .image-list-leave-active {
    position: absolute;
    width: 100px;
    height: 100px;
  }

  .multiple-input {
    width: 100px;
    height: 100px;
    position: absolute;
    opacity: 0;
    overflow: hidden;
    cursor: pointer;
    right: 0;
  }

  .without-edit ~ .single-input {
      width: 100%;
      height: 100px;
      position: absolute;
      opacity: 0;
      overflow: hidden;
      cursor: pointer;
      right: 0;
  }
  .without-edit ~ .single-image .uploaded-block {
      position: relative;
      width: 100px;
      height: 100px;
      border-radius: 10px;
      overflow: hidden;
      transition: all 0.3s ease;
      will-change: transform, opacity;
      display: flex;
      align-items: center;
      justify-content: center;
      &::before {
        content: "";
        position: absolute;
        width: 100%;
        height: 100%;
        background-color: hsl(0deg 1% 21% / 25%);
        transition: opacity 0.3s ease;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
      }

      .file-name {
        font-size: 11px;
      }
    }
</style>