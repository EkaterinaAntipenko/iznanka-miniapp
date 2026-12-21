import bridge from '@vkontakte/vk-bridge'

// Внутри ВКонтакте мини-апп сообщает, что загрузился, и VK убирает экран загрузки.
// В обычном браузере (разработка, ссылка с сайта) делать ничего не нужно
export function initVk() {
  if (!bridge.isEmbedded()) return

  bridge.send('VKWebAppInit').catch(() => {})
}
