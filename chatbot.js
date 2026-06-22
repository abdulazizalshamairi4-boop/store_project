// chatbot.js - المساعد الذكي للموقع

// قاعدة معرفة المنتجات والخدمات
const productKnowledge = {
    categories: {
        'ملابس': {
            keywords: ['ملابس', 'ثوب', 'فستان', 'تنورة', 'بلوزة', 'كنزة', 'بنطلون', 'جينز', 'قميص'],
            products: [
                { name: 'كينزة صوف', price: '100-150 ر.س', features: 'متوفرة بألوان متعددة (أبيض، وردي، كحلي، أحمر، أصفر)' },
                { name: 'تنورة', price: '120-250 ر.س', features: 'تنورة كلاسيكية، منقطة، حريرية' },
                { name: 'بنطلون جينز', price: '100-170 ر.س', features: 'متوفر باللون البني، البرغندي، الكحلي، الغامق' },
                { name: 'فستان', price: '200-250 ر.س', features: 'كلاسيكي، منقط' },
                { name: 'بلوزة', price: '90-180 ر.س', features: 'مخطط، حمراء، بنية بربطة عنق' }
            ]
        },
        'عطور': {
            keywords: ['عطر', 'برفيوم', 'عطور', 'بارفان', 'نسائي'],
            products: [
                { name: 'ماي واي', price: '250 ر.س', features: 'عطر فرنسي أصلي' },
                { name: 'لانكوم', price: '100-280 ر.س', features: 'متوفر بعدة أحجام وتركيزات' },
                { name: 'كوكو شانيل', price: '200 ر.س', features: 'عطر كلاسيكي فاخر' },
                { name: 'ديور', price: '99-199 ر.س', features: 'ديور اديكت، جادور، ميس ديور' }
            ]
        },
        'اكسسوارات': {
            keywords: ['اكسسوار', 'قلادة', 'عقد', 'خاتم', 'اسوارة', 'اقراط', 'طقم', 'كريستال', 'لؤلؤ', 'فضة', 'ذهب'],
            products: [
                { name: 'عقد', price: '100-220 ر.س', features: 'فضي، ذهبي، بالكريستال، على شكل بجعة' },
                { name: 'خاتم', price: '20-80 ر.س', features: 'ذهبي، فضي، مزين بالكريستال' },
                { name: 'اسوارة', price: '30-150 ر.س', features: 'فضية كريستال، طقم فضي مزين باللؤلؤ' },
                { name: 'اقراط', price: '30-60 ر.س', features: 'لؤلؤ، فضي، شكل فراشة' }
            ]
        },
        'تجميل': {
            keywords: ['مكياج', 'تجميل', 'كريم', 'سيروم', 'احمر', 'شفاه', 'عيون', 'وجه', 'اساس', 'مسكرة', 'كحل', 'بودرة', 'بلاشر'],
            products: [
                { name: 'سيروم وجه', price: '50-150 ر.س', features: 'ordinary، مرطب للشعر' },
                { name: 'مكياج عيون', price: '40-200 ر.س', features: 'ضلال، مسكرة، كحل، محدد حواجب' },
                { name: 'مكياج شفاه', price: '40-80 ر.س', features: 'احمر شفاه، ملمع، محدد' },
                { name: 'كريم اساس', price: '50-90 ر.س', features: 'كريم اساس، خافي عيوب، بودرة' }
            ]
        }
    },
    generalInfo: {
        shipping: 'نوصل لجميع مدن المملكة خلال 3-5 أيام عمل، الشحن مجاني للطلبات فوق 200 ر.س',
        payment: 'نقبل الدفع عند الاستلام، وبطاقات الائتمان، والمحافظ الإلكترونية',
        returns: 'يمكنك إرجاع المنتج خلال 14 يوماً من تاريخ الاستلام بشرط أن يكون بحالته الأصلية',
        contact: 'يمكنك التواصل معنا عبر الواتساب أو البريد الإلكتروني support@pinkstore.com'
    }
};

// الأسئلة الشائعة وإجاباتها
const faqs = [
    { question: 'ماهي طرق الدفع المتاحة؟', answer: 'نقبل الدفع عند الاستلام، بطاقات الائتمان (فيزا، ماستركارد، مدى)، والمحافظ الإلكترونية (Apple Pay، Google Pay).' },
    { question: 'كم تكلفة الشحن؟', answer: 'الشحن مجاني للطلبات التي تزيد عن 200 ريال سعودي. للطلبات الأقل، تكلفة الشحن 20 ريال.' },
    { question: 'كيف أستطيع إرجاع منتج؟', answer: 'يمكنك إرجاع المنتج خلال 14 يوماً من تاريخ الاستلام مع تعبئة نموذج الإرجاع. سنقوم باسترداد المبلغ خلال 7 أيام.' },
    { question: 'هل المنتجات أصلية؟', answer: 'نعم، جميع منتجاتنا أصلية 100% ومضمونة من ماركات عالمية.' },
    { question: 'ماذا تفعل العلامة "جديد" على المنتج؟', answer: 'علامة "جديد" تعني أن المنتج تم إضافته خلال آخر 30 يوماً.' }
];

// دالة للبحث عن المنتج
function searchProduct(query) {
    query = query.toLowerCase();
    let results = [];
    
    for (const [category, info] of Object.entries(productKnowledge.categories)) {
        // التحقق من تطابق الكلمة مع الفئة
        const categoryMatch = info.keywords.some(keyword => query.includes(keyword));
        
        for (const product of info.products) {
            const productMatch = product.name.toLowerCase().includes(query) ||
                                product.features.toLowerCase().includes(query);
            
            if (categoryMatch || productMatch) {
                results.push({
                    category: category,
                    name: product.name,
                    price: product.price,
                    features: product.features
                });
            }
        }
    }
    
    return results;
}

// دالة للبحث في الأسئلة الشائعة
function searchFAQ(query) {
    query = query.toLowerCase();
    const bestMatch = faqs.find(faq => 
        faq.question.toLowerCase().includes(query) ||
        query.includes(faq.question.toLowerCase().substring(0, 10))
    );
    return bestMatch;
}

// دالة الاستجابة الذكية
function getBotResponse(userMessage) {
    const msg = userMessage.toLowerCase();
    
    // ردود الترحيب
    const greetings = ['السلام عليكم', 'سلام', 'اهلا', 'مرحبا', 'هلا', 'صباح الخير', 'مساء الخير', 'hi', 'hello'];
    if (greetings.some(g => msg.includes(g))) {
        return "👋 أهلًا بك في PINK STORE! كيف يمكنني مساعدتك اليوم؟ يمكنك سؤالي عن:\n• المنتجات والعروض\n• طرق الشحن والدفع\n• الإرجاع والاستبدال\n• أو فقط تحدث معي 💕";
    }
    
    // ردود الشكر
    const thanks = ['شكرا', 'ممتاز', 'جميل', 'رائع', 'thank you', 'thanks'];
    if (thanks.some(t => msg.includes(t))) {
        return "العفو! 🥰 يسعدني خدمتك. هل تحتاج مساعدة أخرى؟";
    }
    
    // معلومات الشحن
    if (msg.includes('شحن') || msg.includes('توصيل') || msg.includes('delivery')) {
        return `📦 معلومات الشحن:\n${productKnowledge.generalInfo.shipping}`;
    }
    
    // الدفع
    if (msg.includes('دفع') || msg.includes('payment') || msg.includes('بطاقة')) {
        return `💳 طرق الدفع المتاحة:\n${productKnowledge.generalInfo.payment}`;
    }
    
    // الإرجاع
    if (msg.includes('رجوع') || msg.includes('استبدال') || msg.includes('return') || msg.includes('استرجاع')) {
        return `🔄 سياسة الإرجاع:\n${productKnowledge.generalInfo.returns}`;
    }
    
    // التواصل
    if (msg.includes('تواصل') || msg.includes('الدعم') || msg.includes('support') || msg.includes('خدمة')) {
        return `📞 فريق خدمة العملاء موجود لخدمتك:\n${productKnowledge.generalInfo.contact}`;
    }
    
    // البحث عن عطور
    if (msg.includes('عطر') || msg.includes('برفان') || msg.includes('بارفان')) {
        const perfumes = productKnowledge.categories['عطور'].products;
        let response = "🌸 لدينا مجموعة رائعة من العطور:\n";
        perfumes.forEach(p => {
            response += `• ${p.name} - ${p.price}\n`;
        });
        response += "\nهل تود معرفة المزيد عن أي منها؟";
        return response;
    }
    
    // البحث عن اكسسوارات
    if (msg.includes('اكسسوار') || msg.includes('قلادة') || msg.includes('خاتم') || msg.includes('اسوارة') || msg.includes('عقد')) {
        const accessories = productKnowledge.categories['اكسسوارات'].products;
        let response = "💎 تشكيلتنا من الإكسسوارات:\n";
        accessories.forEach(a => {
            response += `• ${a.name} ${a.features} - ${a.price}\n`;
        });
        return response;
    }
    
    // البحث عن ملابس
    if (msg.includes('ملابس') || msg.includes('فستان') || msg.includes('تنورة') || msg.includes('بلوزة') || msg.includes('كنزة')) {
        const clothes = productKnowledge.categories['ملابس'].products;
        let response = "👗 أزياؤنا الجميلة:\n";
        clothes.forEach(c => {
            response += `• ${c.name} - ${c.price}\n`;
        });
        return response;
    }
    
    // البحث عن مكياج
    if (msg.includes('مكياج') || msg.includes('كريم') || msg.includes('سيروم') || msg.includes('احمر') || msg.includes('شفاه')) {
        const makeup = productKnowledge.categories['تجميل'].products;
        let response = "💄 منتجات التجميل المتوفرة:\n";
        makeup.forEach(m => {
            response += `• ${m.name} - ${m.price}\n`;
        });
        return response;
    }
    
    // البحث عن منتج معين
    const searchResults = searchProduct(msg);
    if (searchResults.length > 0) {
        let response = "🔍 وجدت هذه المنتجات المناسبة لك:\n";
        searchResults.slice(0, 3).forEach(p => {
            response += `• ${p.name} (${p.category}) - ${p.price}\n   ${p.features}\n`;
        });
        return response;
    }
    
    // البحث في الأسئلة الشائعة
    const faqMatch = searchFAQ(msg);
    if (faqMatch) {
        return `❓ ${faqMatch.question}\n📝 ${faqMatch.answer}`;
    }
    
    // ردود افتراضية
    const defaultResponses = [
        "💕 كيف أقدر أساعدك اليوم؟ اكتبي لي تفاصيل أكثر عن اللي تبحثين عنه.",
        "🛍️ هل تبحثين عن منتج معين؟ أخبريني باسمه أو الفئة اللي تهمك (ملابس، عطور، اكسسوارات، تجميل).",
        "✨ يمكنك سؤالي عن العروض الجديدة، طرق الدفع، أو طلب مساعدة في اختيار منتج.",
        "🌸 أنا هنا لمساعدتك! إذا احتجت أي شيء، فقط اسأليني 💖"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// إنشاء واجهة الشات بوت
function initChatbot() {
    // إنشاء عناصر الشات بوت
    const chatbotHTML = `
        <div id="chatbot-container" style="position: fixed; bottom: 20px; left: 20px; z-index: 1000;">
            <div id="chatbot-toggle" style="
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #f06292, #f04c83);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                box-shadow: 0 5px 20px rgba(240, 76, 131, 0.4);
                transition: all 0.3s ease;
            ">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    <path d="M8 10h.01M12 10h.01M16 10h.01"></path>
                </svg>
            </div>
            <div id="chatbot-window" style="
                position: absolute;
                bottom: 80px;
                left: 0;
                width: 350px;
                height: 500px;
                background: white;
                border-radius: 20px;
                box-shadow: 0 10px 40px rgba(0,0,0,0.15);
                display: none;
                flex-direction: column;
                overflow: hidden;
            ">
                <div style="
                    background: linear-gradient(135deg, #f06292, #f04c83);
                    color: white;
                    padding: 15px 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 24px;">🌸</span>
                        <div>
                            <div style="font-weight: bold;">PINK STORE Assistant</div>
                            <div style="font-size: 11px; opacity: 0.9;">متصل الآن</div>
                        </div>
                    </div>
                    <div id="chatbot-close" style="cursor: pointer; font-size: 24px;">&times;</div>
                </div>
                <div id="chatbot-messages" style="
                    flex: 1;
                    overflow-y: auto;
                    padding: 15px;
                    background: #fafafa;
                ">
                    <div style="display: flex; margin-bottom: 15px;">
                        <div style="
                            background: linear-gradient(135deg, #f06292, #f04c83);
                            color: white;
                            padding: 10px 15px;
                            border-radius: 18px;
                            border-top-left-radius: 4px;
                            max-width: 80%;
                        ">
                            👋 مرحباً بك في PINK STORE! أنا مساعدك الذكي 💕
                            <br>
                            اسأليني عن المنتجات، العروض، أو أي استفسار!
                        </div>
                    </div>
                </div>
                <div style="padding: 15px; border-top: 1px solid #eee; background: white; display: flex; gap: 10px;">
                    <input type="text" id="chatbot-input" placeholder="اكتب رسالتك هنا..." style="
                        flex: 1;
                        padding: 12px;
                        border: 1px solid #f0c0d0;
                        border-radius: 25px;
                        outline: none;
                        font-family: inherit;
                    ">
                    <button id="chatbot-send" style="
                        background: linear-gradient(135deg, #f06292, #f04c83);
                        border: none;
                        width: 45px;
                        height: 45px;
                        border-radius: 50%;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    ">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    
    // المتغيرات
    const toggleBtn = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const closeBtn = document.getElementById('chatbot-close');
    const sendBtn = document.getElementById('chatbot-send');
    const input = document.getElementById('chatbot-input');
    const messagesContainer = document.getElementById('chatbot-messages');
    
    // فتح/إغلاق الشات
    toggleBtn.addEventListener('click', () => {
        if (chatbotWindow.style.display === 'none' || !chatbotWindow.style.display) {
            chatbotWindow.style.display = 'flex';
        } else {
            chatbotWindow.style.display = 'none';
        }
    });
    
    closeBtn.addEventListener('click', () => {
        chatbotWindow.style.display = 'none';
    });
    
    // إرسال رسالة
    function sendMessage() {
        const message = input.value.trim();
        if (!message) return;
        
        // إضافة رسالة المستخدم
        addMessage(message, 'user');
        input.value = '';
        
        // محاكاة كتابة الرد
        setTimeout(() => {
            const response = getBotResponse(message);
            addMessage(response, 'bot');
        }, 500);
    }
    
    // إضافة رسالة للواجهة
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.style.display = 'flex';
        messageDiv.style.marginBottom = '15px';
        messageDiv.style.justifyContent = sender === 'user' ? 'flex-end' : 'flex-start';
        
        const bubble = document.createElement('div');
        bubble.style.padding = '10px 15px';
        bubble.style.borderRadius = '18px';
        bubble.style.maxWidth = '80%';
        bubble.style.whiteSpace = 'pre-wrap';
        bubble.style.wordWrap = 'break-word';
        
        if (sender === 'user') {
            bubble.style.background = 'linear-gradient(135deg, #f06292, #f04c83)';
            bubble.style.color = 'white';
            bubble.style.borderBottomRightRadius = '4px';
        } else {
            bubble.style.background = '#f0f0f0';
            bubble.style.color = '#333';
            bubble.style.borderBottomLeftRadius = '4px';
        }
        
        bubble.innerHTML = text.replace(/\n/g, '<br>');
        messageDiv.appendChild(bubble);
        messagesContainer.appendChild(messageDiv);
        
        // التمرير للأسفل
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // أحداث الإرسال
    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

// تشغيل الشات بوت عند تحميل الصفحة
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
} else {
    initChatbot();
}