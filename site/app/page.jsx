// Görüntüleyici sayfası: içeriği OHIF'tir. next-hazirla.mjs derlemeden sonra OHIF'in <body> parçasını
// #syv-ohif kabının içine yerleştirir. dangerouslySetInnerHTML sayesinde React bu kabın içine hiç bakmaz,
// hidrasyon OHIF'in kendi React ağacını silmez (ölçüldü: düz kardeş olarak konunca React #418 ile siliyordu).
export default function Goruntuleyici() {
  return <div id="syv-ohif" style={{ height: '100%' }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}
