// 배포 후 이 파일만 수정하면 됩니다.
const CONFIG = {
  // Apps Script 웹 앱 URL (README 3단계). 비워 두면 체험 모드: 시트 전송, AI 피드백, 이메일 없이 동작
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycby8RkTicQbJia4HnqQLPKa3W6oX3Vibw1SEFEiqsJk0ZsjH2MLNirqHluvubj0RLdi1/exec',

  // 이수증에 표시될 발급 기관명
  // 의견 보내기: Apps Script 연결 전에는 이 주소로 메일 앱을 열어요
  FEEDBACK_EMAIL: 'jown14@gmail.com',
  ISSUER: '디지털 리터러시 체험 학습',

  // 이수증 제목
  CERT_TITLE: '디지털 리터러시 체험 이수증',

  // Claude AI 기능 사용 여부 (Apps Script에 API 키가 설정되어 있어야 함)
  AI_ENABLED: false, // Apps Script 스크립트 속성에 ANTHROPIC_API_KEY 를 넣은 뒤 true 로
};
