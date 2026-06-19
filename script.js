/*
 * 主脚本
 * 负责加载问答数据、渲染卡片、分类筛选和搜索功能。
 */

// 分类对应问卷范围映射
const categoryRanges = {
  'A': [1, 10],    // 初心与终局
  'B': [11, 20],   // 名字与品牌
  'C': [21, 30],   // 目标用户
  'D': [31, 40],   // 线索定义
  'E': [41, 50],   // 信源分级
  'F': [51, 60],   // 深度访谈
  'G': [61, 70],   // 城市与活动
  'H': [71, 80],   // AI学习
  'I': [81, 90],   // 交互体验
  'J': [91, 100],  // 审美与UI
  'K': [101, 110], // 商业化
  'L': [111, 120], // 内容治理
  'M': [121, 130], // 工程与数据
  'N': [131, 140], // 传播与增长
  'O': [141, 150]  // 成功与失败
};

let qaData = [];
let activeCategory = 'all';

// DOM元素
const searchInput = document.getElementById('search-input');
const questionsContainer = document.getElementById('questions-container');
const categoryList = document.getElementById('category-list');

// 加载数据并初始化页面
fetch('site_data.json')
  .then(response => response.json())
  .then(data => {
    // 数据按编号排序
    qaData = data.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    renderList();
  })
  .catch(error => {
    console.error('数据加载失败:', error);
    questionsContainer.innerHTML = '<p>抱歉，数据加载出现问题。</p>';
  });

// 渲染问答卡片列表
function renderList() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const fragment = document.createDocumentFragment();
    questionsContainer.innerHTML = '';
    let count = 0;
    qaData.forEach(item => {
      const idNum = parseInt(item.id);
      const inCategory = (activeCategory === 'all') || (idNum >= categoryRanges[activeCategory][0] && idNum <= categoryRanges[activeCategory][1]);
      const inSearch = !searchTerm || item.question.toLowerCase().includes(searchTerm) || item.answer.toLowerCase().includes(searchTerm);
      if (inCategory && inSearch) {
        const card = document.createElement('div');
        card.className = 'question-card';
        const title = document.createElement('h3');
        title.textContent = `Q${item.id}：${item.question}`;
        const answerPreview = document.createElement('p');
        // 简短预览，截取前120个字符
        let preview = item.answer.replace(/\n+/g, ' ').trim();
        if (preview.length > 120) {
          preview = preview.substring(0, 120) + '…';
        }
        answerPreview.textContent = preview;
        const meta = document.createElement('div');
        meta.className = 'meta';
        const idSpan = document.createElement('span');
        idSpan.textContent = `编号：${item.id}`;
        const link = document.createElement('a');
        link.href = `q.html?id=${item.id}`;
        link.className = 'read-more';
        link.textContent = '查看详情';
        meta.appendChild(idSpan);
        meta.appendChild(link);
        card.appendChild(title);
        card.appendChild(answerPreview);
        card.appendChild(meta);
        fragment.appendChild(card);
        count++;
      }
    });
    if (count === 0) {
      questionsContainer.innerHTML = '<p style="padding:1rem;">没有找到匹配的内容。</p>';
    } else {
      questionsContainer.appendChild(fragment);
    }
}

// 搜索事件
searchInput && searchInput.addEventListener('input', () => {
  renderList();
});

// 分类导航点击事件
if (categoryList) {
  categoryList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const category = li.getAttribute('data-category');
    if (!category) return;
    activeCategory = category;
    // 更新active状态
    categoryList.querySelectorAll('li').forEach(node => node.classList.remove('active'));
    li.classList.add('active');
    renderList();
  });
}