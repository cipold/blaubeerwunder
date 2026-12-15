import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import ContentDivider from '@/components/ContentDivider.vue'
import PageIntro from '@/components/PageIntro.vue'

// Bootstrap's CSS is compiled in app.scss with our colors. Of its JavaScript, only the collapse
// plugin is used (data-bs-toggle="collapse").
import 'bootstrap/js/dist/collapse'
import './app.scss'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.component('ContentDivider', ContentDivider)
app.component('PageIntro', PageIntro)

app.mount('#app')
