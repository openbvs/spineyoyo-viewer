/** SpineYOYO Viewer — Hat A · Orthanc (PACS) modu.
 *  Görüntüler klinikteki Orthanc'tan DICOMweb ile okunur, kopyalanmaz.
 *  Tarayıcı yalnız viewer sunucusunu görür: /dicom-web isteklerini serve.mjs yerel Orthanc'a iletir
 *  (Orthanc parolası tarayıcıya hiç gitmez). Yalnız B1'de, klinik ağında çalıştırılır.
 *  Yerel dosya kaynağı da açık kalır (CD/DICOMDIR açmak için). */
window.config = {
  name: 'spineyoyo-viewer/hat-a-orthanc',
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
  defaultDataSourceName: 'orthanc',
  dataSources: [
    {
      namespace: '@ohif/extension-default.dataSourcesModule.dicomweb',
      sourceName: 'orthanc',
      configuration: {
        friendlyName: 'Klinik PACS (Orthanc)',
        name: 'orthanc',
        wadoUriRoot: '/dicom-web',
        qidoRoot: '/dicom-web',
        wadoRoot: '/dicom-web',
        qidoSupportsIncludeField: false,
        supportsReject: false,
        imageRendering: 'wadors',
        thumbnailRendering: 'wadors',
        enableStudyLazyLoad: true,
        supportsFuzzyMatching: true,
        supportsWildcard: true,
        omitQuotationForMultipartRequest: true,
        bulkDataURI: { enabled: true },
      },
    },
    {
      namespace: '@ohif/extension-default.dataSourcesModule.dicomlocal',
      sourceName: 'dicomlocal',
      configuration: { friendlyName: 'Yerel dosyalar (tarayıcıdan çıkmaz)', name: 'DICOM Local' },
    },
  ],
  httpErrorHandler: error => console.warn(error.status),
};
