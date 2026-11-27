/* File: js/main.js
   Điểm khởi chạy duy nhất của toàn bộ game */

window.onload = function () {
  console.log('🚀 Khởi động ANIME BATTLE...');

  // Khởi tạo từng module
  DeckModule.init();
  TraitModule.init();
  EvoModule.init();
  StageModule.init();
  SummonModule.init();
  ShopModule.init();

  // Hiển thị giao diện ban đầu
  UI.renderHUD();
  UI.switchTab('lobby');
};