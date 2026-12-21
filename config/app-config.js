/** SpineYOYO Viewer — Hat A yerel mod yapılandırması.
 *  Yalnız yerel dosya veri kaynağı (dicomlocal): görüntü tarayıcıdan çıkmaz.
 *  Uzak DICOMweb/CloudFront kaynağı BİLEREK yok. Yapay zekâ modülü yok (Hat B). */
window.config = {
  name: 'spineyoyo-viewer/hat-a-yerel',
  routerBasename: null,
  extensions: [],
  modes: [],
  customizationService: {},
  showStudyList: true,
  // Marka: üst çubukta OHIF logosu yerine SpineYOYO Viewer
  whiteLabeling: {
    createLogoComponentFn: React => React.createElement('a', { href: '/', 'aria-label': 'SpineYOYO Viewer' },
      React.createElement('img', { src: '/marka/logo-yatay.svg', alt: 'SpineYOYO Viewer', style: { height: 26, display: 'block' } })),
  },
  // OHIF'in İngilizce "investigational use" penceresi yerine alt şeritteki Türkçe uyarı kullanılır
  investigationalUseDialog: { option: 'never' },
  maxNumberOfWebWorkers: 3,
  showWarningMessageForCrossOrigin: false,
  showCPUFallbackMessage: true,
  showLoadingIndicator: true,
  strictZSpacingForVolumeViewport: true,
  groupEnabledModesFirst: true,
  maxNumRequests: { interaction: 100, thumbnail: 5, prefetch: 25 },
  showErrorDetails: 'always',
  defaultDataSourceName: 'dicomlocal',
  dataSources: [
    {
      namespace: '@ohif/extension-default.dataSourcesModule.dicomlocal',
      sourceName: 'dicomlocal',
      configuration: { friendlyName: 'Yerel dosyalar (tarayıcıdan çıkmaz)', name: 'DICOM Local' },
    },
  ],
  httpErrorHandler: error => console.warn(error.status),
};
