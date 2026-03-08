import { createApp } from 'vue'
import { Quasar } from 'quasar'
import quasarLang from 'quasar/lang/en-US'
import 'quasar/dist/quasar.css'
import './style.css'
import App from './App.vue'
import router from './router'
import { checkApiKey } from './services/weatherApi'

try {
  checkApiKey()
} catch (e) {
  const msg = e instanceof Error ? e.message : 'API key not configured.'
  document.body.innerHTML = `
    <div style="padding: 2rem; font-family: sans-serif; text-align: center; color: #c00;">
      <h2>Configuration Error</h2>
      <p>${msg}</p>
      <p>Create a <code>.env</code> file with <code>VITE_OPENWEATHER_API_KEY=your_key</code></p>
    </div>
  `
  throw e
}

createApp(App)
  .use(router)
  .use(Quasar, {
    plugins: {},
    lang: quasarLang,
  })
  .mount('#app')
