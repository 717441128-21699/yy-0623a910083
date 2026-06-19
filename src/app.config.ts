export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/check/index',
    'pages/summary/index',
    'pages/case-detail/index',
    'pages/tomorrow/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1677FF',
    navigationBarTitleText: '口腔诊所质控',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#1677FF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '今日患者'
      },
      {
        pagePath: 'pages/check/index',
        text: '自查清单'
      },
      {
        pagePath: 'pages/summary/index',
        text: '质控小结'
      },
      {
        pagePath: 'pages/tomorrow/index',
        text: '明日待办'
      }
    ]
  }
})
