// 旅游网站交互逻辑

document.addEventListener('DOMContentLoaded', function() {
    // 移动端菜单切换
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }

    // 导航栏滚动效果
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        }
    });

    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // 关闭移动端菜单
                navLinks.classList.remove('active');
            }
        });
    });

    // 行程规划表单
    const itineraryForm = document.getElementById('itineraryForm');
    if (itineraryForm) {
        itineraryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateItinerary();
        });
    }

    // 预订表单
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitBooking();
        });
    }

    // 预订摘要更新
    const bookingDestination = document.getElementById('bookingDestination');
    const bookingTravelers = document.getElementById('bookingTravelers');
    
    if (bookingDestination) {
        bookingDestination.addEventListener('change', updateBookingSummary);
    }
    if (bookingTravelers) {
        bookingTravelers.addEventListener('input', updateBookingSummary);
    }

    // 弹窗关闭
    const closeBtns = document.querySelectorAll('.close-btn');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // 点击弹窗外部关闭
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeAllModals();
            }
        });
    });

    // 加载已保存的行程
    loadSavedItineraries();
});

// 目的地详情数据
const destinationDetails = {
    maldives: {
        name: '马尔代夫',
        image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800',
        duration: '5-7天',
        bestTime: '11月-次年4月',
        description: '马尔代夫位于印度洋上，由26个环礁和1192个珊瑚岛组成。这里是世界顶级的度假胜地，拥有清澈见底的海水、洁白的沙滩和丰富的海洋生物。无论是蜜月旅行还是家庭度假，马尔代夫都能为您提供难忘的体验。',
        highlights: [
            '入住水上别墅，享受私人泳池和直接下海的便利',
            '体验世界级潜水，探索绚丽的珊瑚礁和热带鱼群',
            '享受私人沙滩晚餐，在星空下品尝美食',
            '参加日落巡航，观赏海豚在海中跳跃',
            '体验传统马尔代夫SPA，放松身心'
        ],
        price: '¥8,999',
        includes: ['往返机票', '水上别墅住宿', '全餐', '机场接送', '浮潜装备']
    },
    switzerland: {
        name: '瑞士阿尔卑斯',
        image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800',
        duration: '7-10天',
        bestTime: '6月-9月（夏季）/ 12月-3月（滑雪）',
        description: '瑞士阿尔卑斯山脉是欧洲最壮丽的自然景观之一。这里有雪山、湖泊、草甸和童话般的小镇。无论是夏季徒步还是冬季滑雪，瑞士都能满足您对阿尔卑斯山的所有幻想。',
        highlights: [
            '乘坐冰川快车，欣赏阿尔卑斯山全景',
            '游览少女峰，欧洲屋脊的壮丽景色',
            '漫步卢塞恩湖畔，感受瑞士的宁静',
            '品尝正宗瑞士巧克力和奶酪火锅',
            '体验世界顶级的滑雪胜地'
        ],
        price: '¥12,599',
        includes: ['往返机票', '四星级酒店', '早餐', '瑞士通票', '导游服务']
    },
    japan: {
        name: '日本京都',
        image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
        duration: '5-7天',
        bestTime: '3月-5月（樱花）/ 10月-11月（红叶）',
        description: '京都是日本千年古都，拥有超过2000座寺庙和神社。这里完美保存了日本传统文化，从艺伎表演到茶道体验，从精致料理到传统手工艺，京都让您深度体验日本文化的精髓。',
        highlights: [
            '参观金阁寺、清水寺等世界遗产',
            '在祗园体验传统艺伎文化',
            '品尝正宗怀石料理',
            '漫步岚山竹林，感受禅意',
            '体验和服租赁，穿越回古代日本'
        ],
        price: '¥5,999',
        includes: ['往返机票', '精品酒店', '早餐', 'JR Pass', '和服体验']
    },
    iceland: {
        name: '冰岛',
        image: 'https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=800',
        duration: '7-10天',
        bestTime: '9月-次年3月（极光）/ 6月-8月（午夜阳光）',
        description: '冰岛是地球上最像外星球的地方。这里有喷发的火山、巨大的冰川、壮丽的瀑布和神秘的极光。冰岛的自然景观独一无二，是探险者和摄影师的天堂。',
        highlights: [
            '追逐北极光，见证天空中的绿色舞蹈',
            '探索蓝冰洞，进入冰川内部世界',
            '浸泡蓝湖温泉，享受地热温泉的舒适',
            '游览黄金圈，看间歇泉喷发',
            '徒步瓦特纳冰川，感受大自然的力量'
        ],
        price: '¥15,999',
        includes: ['往返机票', '特色酒店', '租车', '极光狩猎团', '蓝湖门票']
    },
    bali: {
        name: '巴厘岛',
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
        duration: '5-7天',
        bestTime: '4月-10月',
        description: '巴厘岛是印度尼西亚最著名的度假胜地，被称为"众神之岛"。这里有美丽的海滩、翠绿的梯田、古老的寺庙和独特的文化。无论是冲浪爱好者还是瑜伽修行者，都能在巴厘岛找到属于自己的天堂。',
        highlights: [
            '在乌布体验瑜伽和冥想 retreat',
            '游览海神庙，欣赏壮观的日落',
            '探索德格拉朗梯田，拍摄网红照片',
            '学习传统巴厘岛烹饪',
            '在库塔海滩冲浪或享受阳光'
        ],
        price: '¥4,599',
        includes: ['往返机票', '度假酒店', '早餐', '机场接送', '一日游']
    },
    newzealand: {
        name: '新西兰',
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800',
        duration: '10-14天',
        bestTime: '12月-次年2月',
        description: '新西兰被称为"中土世界"，是《指环王》和《霍比特人》的拍摄地。这里有壮丽的峡湾、雪山、湖泊和草原。新西兰是户外爱好者的天堂，提供从温和的徒步到极限运动的各种体验。',
        highlights: [
            '游览米尔福德峡湾，世界第八大奇迹',
            '在皇后镇体验蹦极、跳伞等极限运动',
            '参观霍比特村，走进电影世界',
            '探索萤火虫洞，看地下星空',
            '品尝新西兰葡萄酒和羊肉'
        ],
        price: '¥13,999',
        includes: ['往返机票', '酒店住宿', '租车', '部分门票', '旅游保险']
    }
};

// 显示目的地详情
function showDestinationDetail(destinationId) {
    const detail = destinationDetails[destinationId];
    if (!detail) return;

    const modal = document.getElementById('destinationModal');
    const content = document.getElementById('modalContent');

    content.innerHTML = `
        <div class="destination-detail">
            <img src="${detail.image}" alt="${detail.name}" class="detail-image">
            <div class="detail-content">
                <h2>${detail.name}</h2>
                <div class="detail-meta">
                    <span><i class="fas fa-clock"></i> ${detail.duration}</span>
                    <span><i class="fas fa-calendar"></i> 最佳时间: ${detail.bestTime}</span>
                </div>
                <p class="detail-description">${detail.description}</p>
                <div class="detail-highlights">
                    <h4>行程亮点</h4>
                    <ul>
                        ${detail.highlights.map(h => `<li>${h}</li>`).join('')}
                    </ul>
                </div>
                <div class="detail-includes">
                    <h4>费用包含</h4>
                    <p>${detail.includes.join('、')}</p>
                </div>
                <div class="detail-price">${detail.price}<span>/人起</span></div>
                <button class="btn btn-primary btn-large" onclick="bookDestination('${destinationId}')">
                    <i class="fas fa-calendar-check"></i> 立即预订
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 从详情页直接预订
function bookDestination(destinationId) {
    closeAllModals();
    const bookingDestination = document.getElementById('bookingDestination');
    if (bookingDestination) {
        bookingDestination.value = destinationId;
        updateBookingSummary();
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    }
}

// 生成行程
function generateItinerary() {
    const destination = document.getElementById('itineraryDestination').value;
    const startDate = document.getElementById('startDate').value;
    const duration = parseInt(document.getElementById('duration').value);
    const travelers = document.getElementById('travelers').value;
    const style = document.querySelector('input[name="style"]:checked').value;

    if (!destination || !startDate) {
        alert('请填写完整信息');
        return;
    }

    const destInfo = destinationDetails[destination];
    const start = new Date(startDate);
    
    // 生成每日行程
    let dayPlans = '';
    const activities = {
        relax: ['抵达后休息', '酒店SPA体验', '海滩漫步', '日落鸡尾酒', '海鲜大餐', '瑜伽课程', '泳池放松', '购物时间'],
        adventure: ['抵达后休整', '徒步探险', '水上运动', '山地骑行', '攀岩体验', '漂流冒险', '野生动物观察', '极限运动'],
        culture: ['抵达后休整', '博物馆参观', '历史遗迹游览', '当地市场探索', '传统工艺体验', '文化表演', '美食之旅', '寺庙参拜']
    };

    const styleActivities = activities[style];

    for (let i = 1; i <= duration; i++) {
        const date = new Date(start);
        date.setDate(date.getDate() + i - 1);
        const dateStr = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
        
        let dayActivity = styleActivities[i] || '自由活动';
        if (i === 1) dayActivity = '抵达' + destInfo.name + '，入住酒店，适应时差';
        if (i === duration) dayActivity = '退房，前往机场，结束美好旅程';

        dayPlans += `
            <div class="day-plan">
                <h5>第${i}天 - ${dateStr}</h5>
                <ul>
                    <li>${dayActivity}</li>
                    <li>享用${i === 1 ? '欢迎' : '特色'}晚餐</li>
                    <li>入住${destInfo.name}精选酒店</li>
                </ul>
            </div>
        `;
    }

    const resultHTML = `
        <div class="itinerary-plan">
            <div class="itinerary-header">
                <h4>${destInfo.name} ${duration}日游</h4>
                <p>${travelers}人 · ${startDate}出发 · ${style === 'relax' ? '休闲度假' : style === 'adventure' ? '探险之旅' : '文化体验'}</p>
            </div>
            ${dayPlans}
            <div class="itinerary-actions">
                <button class="btn btn-primary" onclick="saveItinerary()">
                    <i class="fas fa-save"></i> 保存行程
                </button>
                <button class="btn btn-secondary" onclick="bookItinerary()">
                    <i class="fas fa-calendar-check"></i> 立即预订
                </button>
            </div>
        </div>
    `;

    document.getElementById('itineraryResult').innerHTML = resultHTML;
}

// 保存行程
function saveItinerary() {
    const destination = document.getElementById('itineraryDestination').value;
    const startDate = document.getElementById('startDate').value;
    const duration = document.getElementById('duration').value;
    const travelers = document.getElementById('travelers').value;

    const itinerary = {
        id: Date.now(),
        destination,
        startDate,
        duration,
        travelers,
        createdAt: new Date().toISOString()
    };

    let saved = JSON.parse(localStorage.getItem('itineraries') || '[]');
    saved.push(itinerary);
    localStorage.setItem('itineraries', JSON.stringify(saved));

    alert('行程已保存！');
    loadSavedItineraries();
}

// 加载已保存的行程
function loadSavedItineraries() {
    const container = document.getElementById('savedItinerariesList');
    if (!container) return;

    const saved = JSON.parse(localStorage.getItem('itineraries') || '[]');
    
    if (saved.length === 0) {
        container.innerHTML = '<p style="color: #6b7280;">暂无保存的行程</p>';
        return;
    }

    container.innerHTML = saved.map(item => {
        const destInfo = destinationDetails[item.destination];
        return `
            <div class="saved-itinerary-card">
                <h4>${destInfo.name}</h4>
                <p>${item.startDate} · ${item.duration}天 · ${item.travelers}人</p>
                <div class="actions">
                    <button class="btn-view" onclick="viewSavedItinerary(${item.id})">查看</button>
                    <button class="btn-delete" onclick="deleteItinerary(${item.id})">删除</button>
                </div>
            </div>
        `;
    }).join('');
}

// 查看保存的行程
function viewSavedItinerary(id) {
    const saved = JSON.parse(localStorage.getItem('itineraries') || '[]');
    const itinerary = saved.find(i => i.id === id);
    if (itinerary) {
        document.getElementById('itineraryDestination').value = itinerary.destination;
        document.getElementById('startDate').value = itinerary.startDate;
        document.getElementById('duration').value = itinerary.duration;
        document.getElementById('travelers').value = itinerary.travelers;
        generateItinerary();
    }
}

// 删除行程
function deleteItinerary(id) {
    if (!confirm('确定要删除这个行程吗？')) return;
    
    let saved = JSON.parse(localStorage.getItem('itineraries') || '[]');
    saved = saved.filter(i => i.id !== id);
    localStorage.setItem('itineraries', JSON.stringify(saved));
    loadSavedItineraries();
}

// 预订当前行程
function bookItinerary() {
    const destination = document.getElementById('itineraryDestination').value;
    closeAllModals();
    const bookingDestination = document.getElementById('bookingDestination');
    if (bookingDestination) {
        bookingDestination.value = destination;
        updateBookingSummary();
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    }
}

// 更新预订摘要
function updateBookingSummary() {
    const destination = document.getElementById('bookingDestination');
    const travelers = document.getElementById('bookingTravelers');
    const summary = document.getElementById('bookingSummary');

    if (!destination || !travelers || !summary) return;

    const selectedOption = destination.options[destination.selectedIndex];
    
    if (!destination.value) {
        summary.innerHTML = `
            <div class="summary-empty">
                <i class="fas fa-receipt"></i>
                <p>请填写预订信息查看价格</p>
            </div>
        `;
        return;
    }

    const price = parseInt(selectedOption.dataset.price);
    const numTravelers = parseInt(travelers.value) || 1;
    const total = price * numTravelers;

    summary.innerHTML = `
        <div class="summary-item">
            <span>目的地</span>
            <span>${selectedOption.text.split(' - ')[0]}</span>
        </div>
        <div class="summary-item">
            <span>单价</span>
            <span>¥${price.toLocaleString()}</span>
        </div>
        <div class="summary-item">
            <span>人数</span>
            <span>${numTravelers}人</span>
        </div>
        <div class="summary-item total">
            <span>总计</span>
            <span>¥${total.toLocaleString()}</span>
        </div>
    `;
}

// 提交预订
function submitBooking() {
    const destination = document.getElementById('bookingDestination').value;
    const name = document.getElementById('contactName').value;
    const phone = document.getElementById('contactPhone').value;
    const email = document.getElementById('contactEmail').value;
    const date = document.getElementById('bookingDate').value;
    const travelers = document.getElementById('bookingTravelers').value;

    if (!destination || !name || !phone || !email || !date) {
        alert('请填写所有必填项');
        return;
    }

    // 生成预订编号
    const bookingRef = 'TRV' + Date.now().toString().slice(-8);
    document.getElementById('bookingRef').textContent = bookingRef;

    // 显示成功弹窗
    const successModal = document.getElementById('successModal');
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // 重置表单
    document.getElementById('bookingForm').reset();
    updateBookingSummary();
}

// 关闭成功弹窗
function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    successModal.classList.remove('active');
    document.body.style.overflow = '';
}

// 关闭所有弹窗
function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// ESC键关闭弹窗
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeAllModals();
    }
});
