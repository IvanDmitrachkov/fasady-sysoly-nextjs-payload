export const factoryMap = 'https://yandex.ru/maps/org/fasady_sysoly/233480780373/'

export function FactoryMap() {
  return (
    <iframe
      className="contact-map"
      src="https://yandex.ru/map-widget/v1/?ll=50.821989%2C61.657600&mode=search&oid=233480780373&ol=biz&z=18"
      title="Фабрика «Фасады Сысолы» на Яндекс Картах"
      loading="lazy"
      allowFullScreen
    />
  )
}
