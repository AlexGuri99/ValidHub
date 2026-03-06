(function() {
    const API_URL = window.location.hostname === 'localhost' || window.location.hostname === 'cdpn.io' 
        ? 'http://localhost:3000' 
        : 'https://validhub.net';

    // 1. Inject font aggressively via <style> to bypass external link restrictions
    const style = document.createElement('style');
    style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@400;500;600;700;800;900&display=swap');
        .vh-widget-font { font-family: 'Afacad Flux', sans-serif !important; }
    `;
    document.head.appendChild(style);

    // 2. Fractional Stars Logic
    function getStarsHtml(rating) {
        let html = '<div style="display:flex;gap:2px;">';
        for(let i=1; i<=5; i++) {
            const fillPercent = Math.max(0, Math.min(1, rating - (i - 1))) * 100;
            html += `
            <div style="position:relative; width:16px; height:16px;">
                <svg style="width:16px;height:16px;fill:#e2e8f0;position:absolute;top:0;left:0;" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
                <div style="position:absolute;top:0;left:0;height:100%;width:${fillPercent}%;overflow:hidden;">
                    <svg style="width:16px;height:16px;fill:#facc15;" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                </div>
            </div>`;
        }
        html += '</div>';
        return html;
    }

    const miniWidget = document.getElementById('validhub-widget-mini');
    const carouselWidget = document.getElementById('validhub-widget-carousel');

    if (!miniWidget && !carouselWidget) return;

    const activeWidget = miniWidget || carouselWidget;
    const businessId = activeWidget.getAttribute('data-id');
    const theme = activeWidget.getAttribute('data-theme') || 'light';

    fetch(`${API_URL}/api/widget-data/${businessId}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) return;

            const bg = theme === 'dark' ? '#0f172a' : '#ffffff';
            const textMain = theme === 'dark' ? '#ffffff' : '#0f172a';
            const textSub = theme === 'dark' ? '#94a3b8' : '#64748b';
            const border = theme === 'dark' ? '#1e293b' : '#e2e8f0';
            const innerBg = theme === 'dark' ? '#1e293b' : '#f8fafc';

            // 3. Dynamic Logo Logic (Image or Fallback Letter)
            const miniLogoHtml = data.logo 
                ? `<img src="${data.logo}" alt="Logo" style="width:48px; height:48px; object-fit:contain; border-radius:8px;" />`
                : `<div style="width:48px; height:48px; border-radius:8px; background:#f1f5f9; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:bold; color:#94a3b8;">${data.name.charAt(0).toUpperCase()}</div>`;
            
            const carouselLogoHtml = data.logo 
                ? `<img src="${data.logo}" alt="Logo" style="width:40px; height:40px; object-fit:contain; border-radius:8px;" />`
                : `<div style="width:40px; height:40px; border-radius:8px; background:#f1f5f9; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:bold; color:#94a3b8;">${data.name.charAt(0).toUpperCase()}</div>`;

            if (miniWidget) {
                miniWidget.innerHTML = `
                    <a href="${API_URL}/company/${data.slug}" target="_blank" style="text-decoration:none; display:inline-block;" class="vh-widget-font">
                        <div style="background:${bg}; border:1px solid ${border}; border-radius:12px; padding:16px; display:flex; align-items:center; gap:16px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); width:max-content;">
                            <div style="display:flex; align-items:center; justify-content:center;">
                                ${miniLogoHtml}
                            </div>
                            <div>
                                <div style="color:${textMain}; font-weight:bold; font-size:16px; margin-bottom:4px;">Excellent</div>
                                <div style="display:flex; align-items:center; gap:6px;">
                                    ${getStarsHtml(data.overall_rating)}
                                    <span style="color:${textMain}; font-weight:bold; font-size:14px;">${data.overall_rating}</span>
                                </div>
                            </div>
                            <div style="text-align:right; margin-left:16px; border-left:1px solid ${border}; padding-left:16px;">
                                <div style="color:${textSub}; font-size:12px; font-weight:bold;">${data.total_reviews_count} Reviews</div>
                                <div style="color:${textSub}; font-size:10px; margin-top:2px;">${data.gold_reviews_count} Verified</div>
                            </div>
                        </div>
                    </a>
                `;
            }

            if (carouselWidget) {
                const cardsHtml = (data.reviews || []).map(r => `
                    <div style="flex: 0 0 320px; background:${innerBg}; border:1px solid ${border}; border-radius:12px; padding:20px; box-sizing:border-box; display:flex; flex-direction:column;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            ${getStarsHtml(r.rating)}
                            <span style="font-size:11px; color:${textSub}; font-weight:bold;">${r.date}</span>
                        </div>
                        <p style="font-size:14px; color:${textMain}; margin:0 0 16px 0; line-height:1.5; flex-grow:1; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden;">
                            "${r.content}"
                        </p>
                        <div style="display:flex; align-items:center; gap:8px; border-top:1px solid ${border}; padding-top:12px;">
                            <div style="width:24px; height:24px; border-radius:50%; background:${border}; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:bold; color:${textMain};">
                                ${r.author.charAt(0)}
                            </div>
                            <div style="font-size:12px; font-weight:bold; color:${textMain};">${r.author}</div>
                        </div>
                    </div>
                `).join('');

                carouselWidget.innerHTML = `
                    <div class="vh-widget-font" style="width:100%; overflow:hidden; background:${bg}; border:1px solid ${border}; border-radius:16px; padding:24px; box-sizing:border-box;">
                        
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; flex-wrap:wrap; gap:16px;">
                            <div style="display:flex; align-items:center; gap:12px;">
                                <div style="display:flex; align-items:center; justify-content:center;">
                                    ${carouselLogoHtml}
                                </div>
                                <div>
                                    <div style="font-weight:bold; font-size:18px; color:${textMain}; margin-bottom:2px;">${data.name} Reviews</div>
                                    <a href="${API_URL}/company/${data.slug}" target="_blank" style="font-size:12px; color:${textSub}; text-decoration:none; font-weight:bold;">Powered by ValidHub</a>
                                </div>
                            </div>
                            
                            <div style="text-align:right;">
                                <div style="display:flex; align-items:center; gap:8px; justify-content:flex-end;">
                                    <span style="font-size:24px; font-weight:900; color:${textMain}; line-height:1;">${data.overall_rating}</span>
                                    ${getStarsHtml(data.overall_rating)}
                                </div>
                                <div style="font-size:12px; color:${textSub}; margin-top:4px; font-weight:bold;">Based on ${data.total_reviews_count} verified reviews</div>
                            </div>
                        </div>
                        
                        <div style="display:flex; gap:16px; overflow-x:auto; padding-bottom:12px; scroll-snap-type:x mandatory; scrollbar-width:thin; -webkit-overflow-scrolling:touch;">
                            ${cardsHtml}
                        </div>
                        
                    </div>
                `;
            }
        })
        .catch(err => console.error("ValidHub Widget Error:", err));
})();