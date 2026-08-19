<template>

    <!-- v-if map inside dialog -->
    <Dialog
        modal
        :show_inputs="show_inputs"
        :visible="props.visible"
        :lat="lat"
        :lng="lng"
        :closeModal_btn="closeModal_btn"
        class="map_style"
        v-if="showAsDialog"
        :dismissableMask="true"
    >
        <div class="modal-body-main modal-pad">
            <button type="button" class="close transparent" v-if="props.closeModal_btn" @click="closeDialog">
                <i class="far fa-times-circle"></i>
            </button>

            <div class="map_section">
                <div class="d-flex align-items-center mt-4 mb-4 gap-4 map-search-row">
                        <div class="main_input with_icon map-search-field" v-if="!props.AutoComplete">
                            <div class="map-search-input-wrap">
                                <div class="position-relative flex-grow-1">
                                    <GMapAutocomplete
                                        :placeholder="$t('Global.short_address_hint')"
                                        @place_changed="setPlace"
                                        class="search_here custum-input-icon"
                                        :value="address"
                                    >
                                    </GMapAutocomplete>
                                </div>
                                <div class="static-btn">
                                    <i class="fas fa-search"></i>
                                </div>
                            </div>
                        </div>
                </div>

                <GMapMap
                    :center="center"
                    :zoom="8"
                    map-type-id="terrain"
                    class="real_map"
                    @click="getPositionmarker($event)"
                >
                    <GMapMarker
                        @dragend="getPositionmarker($event)"
                        :position="center"
                        :draggable="props.isDraggable"
                        :icon="{
                            url: markerImage,
                            scaledSize: { width: 20, height: 35, f: 'px', b: 'px' },
                        }"
                    />
                </GMapMap>
                <div class="map-current-control" v-if="props.current_location_button">
                    <button
                        class="custom-btn smm bold getCurent"
                        @click="getCurrentLocatoin"
                    >
                        {{ $t("Global.current_location") }}
                    </button>
                </div>
                
            </div>

            <div class="flex-group-me mt-4" v-if="props.submit_location">
                <button type="button" class="custom-btn bold" @click="closeModal">
                    {{ $t("Auth.confirmation") }}
                    <span class="spinner-border spinner-border-sm" v-if="props.confirm_loading" role="status" aria-hidden="true"></span>
                </button>
            </div>
        </div>
    </Dialog>

    <!-- v-if map outside dialog -->
    <div class="" v-else>
        <div class="modal-body-main modal-pad" >

                <div class="map_section">
                    <div class="d-flex align-items-center mt-4 mb-4 gap-4 map-search-row">
                        <div class="main_input with_icon map-search-field" v-if="!props.AutoComplete">
                            <div class="map-search-input-wrap">
                                <div class="position-relative flex-grow-1">
                                    <GMapAutocomplete
                                        :placeholder="$t('Global.short_address_hint')"
                                        @place_changed="setPlace"
                                        class="search_here custum-input-icon"
                                        :value="address"
                                    >
                                    </GMapAutocomplete>
                                </div>
                                <div class="static-btn">
                                    <i class="fas fa-search"></i>
                                </div>
                            </div>
                        </div>
                    </div>
    
                    <GMapMap
                        :center="center"
                        :zoom="8"
                        map-type-id="terrain"
                        class="real_map"
                        @click="getPositionmarker($event)"
                    >
                        <GMapMarker
                            @dragend="getPositionmarker($event)"
                            :position="center"
                            :draggable="props.isDraggable"
                            :icon="{
                                url: markerImage,
                                scaledSize: { width: 20, height: 35, f: 'px', b: 'px' },
                            }"
                        />
                    </GMapMap>
                    <div class="map-current-control" v-if="props.current_location_button">
                        <button
                            class="custom-btn smm bold getCurent"
                            @click.prevent="getCurrentLocatoin"
                        >
                            {{ $t("Global.current_location") }}
                        </button>
                    </div>
                    
                </div>
    
                <div class="flex-group-me mt-4" v-if="!props.submit_location">
                    <button type="button" class="custom-btn bold" :class="{ 'full-width' : props.isFullWidth }" @click="closeModal">
                        {{ $t("Auth.confirmation") }}
                        <span class="spinner-border spinner-border-sm" v-if="props.confirm_loading" role="status" aria-hidden="true"></span>
                    </button>
                </div>
        </div>
    </div>


</template>

<script setup>

import markerImage from "@/assets/images/marker.svg";

// props

const props = defineProps({
        show_inputs: Boolean,
        lat: Number,
        lng: Number,
        title: String,
        current_location: Boolean,
        closeModal_btn: Boolean,
        AutoComplete: Boolean,
        isDraggable: {
            type: Boolean,
            default: true
        },
        resetTitle: Boolean,
        CurrentTitle: String,
        CurrentDesc: String,
        mapAddress: String,
        visible: Boolean,
        submit_location: {
            type: Boolean,
            default: true
        },
        current_location_button: {
            type: Boolean,
            default: false
        },
        showAsDialog: {
            type: Boolean,
            default: true
        },
        confirm_loading: Boolean,
        triggerUpdate: Boolean,
        isFullWidth: {
            type: Boolean,
            default: false
        },
    });

// refs

const address = ref(props.mapAddress);
const description = ref(props.CurrentDesc);
const selectedAddress = ref(null);
const lat = ref(null);
const lng = ref(null);

const center = ref({ lat: 0, lng: 0 });  // Initialize with default coordinates instead of null

const emit = defineEmits(["updateAddress"]);

const closeDialog = () => {
    emit("handleClose");
}

const closeModal = () => {
    lat.value = center.value.lat;
    lng.value = center.value.lng;
    emit("closeModal");
};

// watch props changes to update center
watch(() => [props.lat, props.lng], ([newLat, newLng]) => {
    if (typeof newLat === 'number' && typeof newLng === 'number' && isFinite(newLat) && isFinite(newLng)) {
        center.value = { lat: newLat, lng: newLng };
    }
}, { immediate: true });

watch(() => props.mapAddress, (newVal) => {
    address.value = newVal;
}, { immediate: true });

function getLanguage() {
    const locale = localStorage.getItem("locale");
    return (locale === null || locale === "ar") ? "ar" : "en";
};

function setPlace(e) {
    address.value = e.formatted_address;
    lat.value = e.geometry.location.lat();
    lng.value = e.geometry.location.lng();

    console.log('setPlace', e)

    let city = '';
    let country = '';

    if (e.address_components) {
        e.address_components.forEach(component => {
            if (component.types.includes('locality') || component.types.includes('administrative_area_level_2')) {
                city = component.long_name;
            }
            if (component.types.includes('country')) {
                country = component.long_name;
            }
        });
    }

    selectedAddress.value = `${country}, ${city}`;

    center.value.lat = e.geometry.location.lat();
    center.value.lng = e.geometry.location.lng();

    emit("updateAddress", address.value);
    handleMapUpdate(center.value.lat, center.value.lng, address.value);
}

function getPositionmarker(e) {
    center.value.lat = e.latLng.lat();
    center.value.lng = e.latLng.lng();
    getaddressfromlatlng();
}

function getaddressfromlatlng() {
    const geocoder = new google.maps.Geocoder();
    const language = getLanguage();
    geocoder.geocode(
        { location: center.value, language: language },
        (results, status) => {
            if (status === "OK" && results[0]) {
                address.value = results[0].formatted_address;

                let city = '';
                let country = '';

                if (results[0].address_components) {
                    results[0].address_components.forEach(component => {
                        if (component.types.includes('locality') || component.types.includes('administrative_area_level_2')) {
                            city = component.long_name;
                        }
                        if (component.types.includes('country')) {
                            country = component.long_name;
                        }
                    });
                }

                selectedAddress.value = `${country}, ${city}`;

                // Fix: Check if the input exists before setting value
                const input = document.querySelector(".pac-target-input");
                if (input) {
                    input.value = results[0].formatted_address;
                }
                
                emit("updateAddress", address.value);
                handleMapUpdate(center.value.lat, center.value.lng, address.value);
            } else {
                address.value = "No results found";
            }
        }
    );
}

function getCurrentLocatoin() {
    try {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const newLat = position.coords.latitude;
                    const newLng = position.coords.longitude;
                    
                    if (typeof newLat === 'number' && typeof newLng === 'number' && 
                        isFinite(newLat) && isFinite(newLng)) {
                        center.value = { lat: newLat, lng: newLng };
                        lat.value = newLat;  // Fix: Set latitude, not longitude
                        lng.value = newLng;
                        getaddressfromlatlng();
                    } else {
                        console.error("Invalid coordinates received:", { newLat, newLng });
                    }
                },
                (error) => {
                    console.error("Error getting location:", error);
                }
            );
        } else {
            alert("Geolocation is not supported by this browser.");
        }
    } catch (error) {
        console.error("Error getting location:", error);
    }
}

onMounted(() => {
  if (props.current_location) {
    getCurrentLocatoin();

  } 
});

watch(() => props.current_location, (newVal) => {
  if (newVal) {
    getCurrentLocatoin();
  }
});

// function to handle map update lat and lng
function handleMapUpdate(newLat, newLng, newAddress) {
    center.value = { lat: newLat, lng: newLng };
    address.value = newAddress;
    emit('updateAddress', { lat: newLat, lng: newLng, address: newAddress });
}
</script>

<style lang="scss">
    .dirmain {
        .main_input {
            width: 100%;
        }
    }

    .main_input {
        &.search_here {
            border: 1px solid #eee;
            background-color: #eee;
        }
    }

    .flex-group-me {
        justify-content: center;
    }
    .map_search_img {
        height: 30px;
        width: 30px;
        position: absolute;
        top: 50%;
        transform: translate(0%, -50%);
    }
</style>

<style lang="scss">
    // hidden close modal button
    .map_style {
        border: 1px solid #eee;
        width: 650px;
        max-width: calc(100% - 20px);
        .p-dialog-header {
            .p-dialog-header-icons {
                display: none;
            }
        }
        .close {
            background: #F0516D;
            color: #fff;
            border-radius: 50%;
            width: 22px;
            height: 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 13px;
            margin-inline-start: auto;
        }
    }

    .real_map {
        width: 100%;
        height: 330px;
        border: 1px solid #dddddd;
        border-radius: 10px;
        overflow: hidden;
    }
</style>

<style lang="scss" scoped>
.static-btn {
  background-color: #fff;
}

.map-current-control {
  pointer-events: none;
}

.getCurent {
  width: auto !important;
  min-width: 0 !important;
  max-width: none !important;
  min-height: 34px !important;
  height: auto !important;
  padding: 6px 12px !important;
  gap: 6px;
  border-radius: 6px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  line-height: 1.2 !important;
  white-space: nowrap;
}

.main_input.with_icon.map-search-field {
  position: relative;
  display: block;
  overflow: visible;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
}

.map-search-input-wrap {
  position: relative;
  width: 100%;
}
</style>
