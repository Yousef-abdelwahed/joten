<template>
  <div class="maintenance-container">
    <div class="maintenance-content">
      <div class="maintenance-icon">
        <i class="fas fa-tools"></i>
      </div>
      
      <h1 class="maintenance-title">{{ $t('maintenance.title') }}</h1>
      <p class="maintenance-description">{{ $t('maintenance.description') }}</p>
      
      <div class="maintenance-message">
        <p>{{ $t('maintenance.message') }}</p>
      </div>

      <div class="social-links d-flex justify-content-center">
        <GlobalSocials :iconClass="true" />
      </div>
      
      <div class="back-soon">
        <p>{{ $t('maintenance.back_soon') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
  definePageMeta({
    layout: false,
    name: 'maintenance.page_title'
  });

  // Prevent back navigation during maintenance
  if (process.client) {
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', () => {
      window.history.pushState(null, '', window.location.href);
    });
  }

  // Check maintenance status periodically
  const checkMaintenanceStatus = async () => {
    try {
      const globalStore = useGlobalStore();
      const advertisement = await globalStore.fetchAdvertisement({ force: true });
      
      // إذا الـ maintenance_mode_status أصبح false، اروح على الصفحة الرئيسية
      if (advertisement?.maintenance_mode_status == false) {
        console.log('Maintenance mode disabled, redirecting to home...');
        await navigateTo('/');
      }
    } catch (error) {
      console.error('Error checking maintenance status:', error);
    }
  };

  // Check immediately when component mounts
  onMounted(() => {
    checkMaintenanceStatus();
  });

  // Check every 30 seconds
  let maintenanceInterval;
  if (process.client) {
    maintenanceInterval = setInterval(checkMaintenanceStatus, 30000);
  }

  // Clean up interval on unmount
  onUnmounted(() => {
    if (maintenanceInterval) {
      clearInterval(maintenanceInterval);
    }
  });
</script>

<style lang="scss" scoped>
.maintenance-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Arial', sans-serif;
  direction: rtl;
  
  .maintenance-content {
    text-align: center;
    background: rgba(255, 255, 255, 0.95);
    padding: 60px 40px;
    border-radius: 20px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    max-width: 500px;
    margin: 20px;
    backdrop-filter: blur(10px);
    
    .maintenance-icon {
      font-size: 80px;
      color: var(--main, #667eea);
      margin-bottom: 30px;
      animation: pulse 2s infinite;
    }
    
    .maintenance-title {
      font-size: 2.5rem;
      color: #333;
      margin-bottom: 20px;
      font-weight: bold;
      
      @media (max-width: 768px) {
        font-size: 2rem;
      }
    }
    
    .maintenance-description {
      font-size: 1.2rem;
      color: #666;
      margin-bottom: 30px;
      line-height: 1.6;
      
      @media (max-width: 768px) {
        font-size: 1rem;
      }
    }
    
    .maintenance-message {
      background: #f8f9fa;
      padding: 25px;
      border-radius: 15px;
      border-left: 5px solid var(--main, #667eea);
      margin-bottom: 30px;
      
      p {
        margin: 0;
        color: #555;
        font-size: 1.1rem;
        line-height: 1.6;
      }
    }
    
    .social-links {
      margin: 30px 0;
      
      :deep(.social-media) {
        justify-content: center;
        gap: 20px;
        
        a {
          font-size: 1.5rem;
          transition: transform 0.3s ease;
          
          &:hover {
            transform: scale(1.2);
          }
        }
      }
    }
    
    .back-soon {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      
      p {
        color: #888;
        font-size: 1rem;
        margin: 0;
        font-style: italic;
      }
    }
  }
}

@keyframes pulse {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

// RTL Support
html[dir="ltr"] .maintenance-container {
  direction: ltr;
  
  .maintenance-content {
    .maintenance-message {
      border-left: none;
      border-right: 5px solid var(--main, #667eea);
    }
  }
}

// Dark mode support
@media (prefers-color-scheme: dark) {
  .maintenance-container {
    .maintenance-content {
      background: rgba(0, 0, 0, 0.9);
      color: #fff;
      
      .maintenance-title {
        color: #fff;
      }
      
      .maintenance-description {
        color: #ccc;
      }
      
      .maintenance-message {
        background: rgba(255, 255, 255, 0.1);
        
        p {
          color: #ddd;
        }
      }
      
      .back-soon p {
        color: #aaa;
      }
    }
  }
}
</style>
