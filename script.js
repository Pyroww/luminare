// Função simples para navegar entre telas
function navigateTo(screenId) {
    // Verifica se a tela existe
    const targetScreen = document.getElementById(screenId);

    if (targetScreen) {
        // 1. Remove a classe active de todas as telas
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        
        // 2. Adiciona active na tela alvo
        targetScreen.classList.add('active');
        
        // 3. (Opcional) Toca um som de clique aqui se quiser no futuro
    } else {
        // Se a tela não existe (Ex: screen-game-vogais que faremos na etapa 3)
        alert("Esta fase será construída na Etapa 3!");
    }
}

// Inicialização (se precisar carregar dados salvos no futuro)
document.addEventListener('DOMContentLoaded', () => {
    console.log("Luminare iniciado!");
});


// Lógica para impedir clique em fases bloqueadas
document.addEventListener('DOMContentLoaded', () => {
    
    // Pega todos os botões de fase que têm a classe 'locked'
    const lockedLevels = document.querySelectorAll('.level-node.locked');
    
    lockedLevels.forEach(level => {
        level.addEventListener('click', (e) => {
            // Impede que o clique propague (não faz nada)
            e.stopPropagation();
            
            // Efeito visual de "Negado" (treme o cadeado)
            level.style.transform = 'translateX(-50%) translateX(5px)';
            setTimeout(() => {
                level.style.transform = 'translateX(-50%) translateX(-5px)';
            }, 100);
            setTimeout(() => {
                level.style.transform = 'translateX(-50%)';
            }, 200);
            
            alert("Esta fase está bloqueada! Complete a anterior ou assine o Premium.");
        });
    });
});

/* --- VARIÁVEIS DO JOGO --- */
let score = 0;
let currentDraggedElement = null;
let initialX = 0;
let initialY = 0;
let originalPosition = { left: 0, top: 0 }; // Para voltar o card se errar

/* --- INICIALIZAÇÃO --- */
document.addEventListener('DOMContentLoaded', () => {
    // Configura os eventos de Drag para todos os itens
    const draggables = document.querySelectorAll('.draggable-item');
    
    draggables.forEach(item => {
        // Eventos para Mouse (PC)
        item.addEventListener('mousedown', startDrag);
        
        // Eventos para Touch (Celular)
        item.addEventListener('touchstart', startDrag, { passive: false });
    });
});

/* --- LÓGICA DE DRAG & DROP (HÍBRIDA) --- */
function startDrag(e) {
    e.preventDefault(); // Impede scroll da tela enquanto arrasta

    // Identifica se é toque ou mouse
    const event = e.touches ? e.touches[0] : e;
    
    currentDraggedElement = this;
    
    // Salva a posição original para caso precise voltar
    const rect = currentDraggedElement.getBoundingClientRect();
    originalPosition = {
        left: rect.left,
        top: rect.top,
        parent: currentDraggedElement.parentElement // Para saber onde devolver
    };

    // Prepara o elemento para mover
    currentDraggedElement.style.position = 'fixed';
    currentDraggedElement.style.left = event.clientX - (rect.width / 2) + 'px';
    currentDraggedElement.style.top = event.clientY - (rect.height / 2) + 'px';
    currentDraggedElement.style.zIndex = '1000';
    currentDraggedElement.classList.add('dragging');

    // Adiciona ouvintes de movimento global
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
}

function onMove(e) {
    if (!currentDraggedElement) return;
    e.preventDefault(); // Impede scroll

    const event = e.touches ? e.touches[0] : e;
    
    // Atualiza posição do elemento
    currentDraggedElement.style.left = event.clientX - 50 + 'px'; // 50 é metade da largura aprox
    currentDraggedElement.style.top = event.clientY - 60 + 'px';
}

function onEnd(e) {
    if (!currentDraggedElement) return;

    // Remove ouvintes globais
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onEnd);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('touchend', onEnd);

    // Verifica colisão com a área alvo (A Bolha)
    const target = document.getElementById('target-zone');
    const targetRect = target.getBoundingClientRect();
    const itemRect = currentDraggedElement.getBoundingClientRect();

    // Lógica simples de colisão (se os retângulos se sobrepõem)
    const overlap = !(itemRect.right < targetRect.left || 
                      itemRect.left > targetRect.right || 
                      itemRect.bottom < targetRect.top || 
                      itemRect.top > targetRect.bottom);

    if (overlap) {
        checkAnswer(currentDraggedElement);
    } else {
        resetPosition(currentDraggedElement);
    }
    
    currentDraggedElement = null;
}

function checkAnswer(element) {
    const letter = element.getAttribute('data-letter');
    const feedback = document.getElementById('feedback-msg');

    if (letter === 'A') {
        // ACERTOU!
        feedback.textContent = "Muito Bem! 🎉";
        feedback.classList.remove('hidden', 'error');
        
        // Efeito visual na bolha
        document.querySelector('.bubble-visual').style.transform = "scale(1.2)";
        setTimeout(() => document.querySelector('.bubble-visual').style.transform = "scale(1)", 300);

        // Somar Pontos
        score += 10;
        document.getElementById('score-val').textContent = score;

        // "Consome" o item (some com ele)
        element.style.transform = "scale(0)";
        setTimeout(() => element.remove(), 300);

        // Verifica vitória
        setTimeout(() => {
            alert("Parabéns! Você completou a fase das vogais!");
            navigateTo('screen-map');
        }, 1000);

    } else {
        // ERROU!
        feedback.textContent = "Ops! Tente outra. ❌";
        feedback.classList.remove('hidden');
        feedback.classList.add('error');
        resetPosition(element); // Devolve o item pro lugar
        
        // Esconde msg de erro após 2s
        setTimeout(() => feedback.classList.add('hidden'), 2000);
    }
}

function resetPosition(element) {
    // Remove estilos de 'arrastar' para voltar ao fluxo normal do CSS
    element.style.position = '';
    element.style.left = '';
    element.style.top = '';
    element.style.zIndex = '';
    element.classList.remove('dragging');
}

/* --- SISTEMA DE ASSINATURA E PERSISTÊNCIA --- */

// Verifica status ao iniciar
document.addEventListener('DOMContentLoaded', () => {
    checkPremiumStatus();
    
    // Atualiza botão "Para os Pais" na Home se ainda não tiver onclick
    const btnParents = document.querySelector('.secondary-actions .btn-card:nth-child(2)');
    if(btnParents) {
        btnParents.onclick = function() { navigateTo('screen-parents'); };
    }
});

// Sobrescreve a função navigateTo original para checar status quando entra na tela dos pais
const originalNavigateTo = navigateTo;
navigateTo = function(screenId) {
    originalNavigateTo(screenId);
    
    if (screenId === 'screen-parents') {
        checkPremiumStatus();
    }
};

function checkPremiumStatus() {
    const isPremium = localStorage.getItem('luminare_premium') === 'true';
    const reportContainer = document.getElementById('report-lock-container');
    const lockOverlay = document.getElementById('premium-lock-overlay');
    
    // Se o elemento não existir na tela atual, retorna
    if (!reportContainer) return;

    if (isPremium) {
        // Desbloqueia
        reportContainer.classList.remove('locked-content');
        lockOverlay.style.display = 'none';
        
        // Desbloqueia as fases no mapa também (Visualmente)
        document.querySelectorAll('.level-node.locked').forEach(node => {
            node.classList.remove('locked');
            node.querySelector('.node-circle').innerText = '🔓'; // Troca cadeado por desbloqueado
            // Nota: Para desbloquear a lógica de clique, precisaríamos alterar o listener, 
            // mas para este protótipo visual, isso basta.
        });
    } else {
        // Bloqueia
        reportContainer.classList.add('locked-content');
        lockOverlay.style.display = 'flex';
    }
}

function simulatePurchase() {
    console.log("Clique em assinar detectado!"); // Para debug

    const btn = document.querySelector('.btn-subscribe');
    
    // Feedback visual imediato para você saber que clicou
    btn.innerText = "PROCESSANDO...";
    btn.style.background = "#bdc3c7"; // Fica cinza
    btn.disabled = true; // Impede clicar duas vezes
    
    setTimeout(() => {
        // Salva no navegador que o usuário pagou
        localStorage.setItem('luminare_premium', 'true');
        
        alert("🎉 Assinatura confirmada! Bem-vindo ao Luminare Premium.");
        
        // Redireciona de volta para a área dos pais
        navigateTo('screen-parents');
        
        // Restaura o botão (caso o usuário volte nesta tela depois)
        btn.innerText = "ASSINAR AGORA";
        btn.style.background = "#F1C40F";
        btn.disabled = false;
        
    }, 1500); // Espera 1.5 segundos
}


/* --- SISTEMA DE CONQUISTAS --- */

// Lista de conquistas (IDs do HTML)
const achievementsList = [
    'medal-first-step',
    'medal-vogais-master',
    'medal-supporter'
];

// Função genérica para salvar uma conquista
function unlockAchievement(medalId) {
    // Verifica se já não tem essa medalha
    if (localStorage.getItem(medalId) !== 'true') {
        localStorage.setItem(medalId, 'true');
        
        // Feedback visual (Alerta simples)
        alert(`🏆 Nova Conquista Desbloqueada!`);
    }
}

// Atualiza a tela visualmente com base no LocalStorage
function updateAchievementsScreen() {
    achievementsList.forEach(medalId => {
        const hasMedal = localStorage.getItem(medalId) === 'true';
        const medalElement = document.getElementById(medalId);
        
        if (medalElement) {
            if (hasMedal) {
                medalElement.classList.remove('locked');
            } else {
                medalElement.classList.add('locked');
            }
        }
    });
}

// ----------------------------------------------------
// ATUALIZAÇÕES NAS FUNÇÕES EXISTENTES (IMPORTANTE!)
// ----------------------------------------------------

// 1. Atualize a função de Inicialização
document.addEventListener('DOMContentLoaded', () => {
    // Dá a medalha de "Primeiros Passos" só de abrir o app
    unlockAchievement('medal-first-step');
    
    // Configura o botão da Home para ir para Conquistas
    const btnConquistas = document.querySelector('.secondary-actions .btn-card:nth-child(1)');
    if (btnConquistas) {
        btnConquistas.onclick = function() { navigateTo('screen-achievements'); };
    }
});

// 2. Atualize o navigateTo para carregar as medalhas ao entrar na tela
const superNavigateTo = navigateTo; // Guarda a referência antiga (se já não fez isso antes)
navigateTo = function(screenId) {
    // Executa a navegação normal
    // Nota: Se você já fez o override na etapa 4, use apenas a lógica abaixo dentro da sua função atual
    
    // (Replicando lógica básica de navegação caso tenha sobrescrito)
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if(target) target.classList.add('active');

    // Lógica Específica
    if (screenId === 'screen-achievements') {
        updateAchievementsScreen();
    }
    if (screenId === 'screen-parents') {
        // (Lógica da etapa 4 se ainda existir)
        if(typeof checkPremiumStatus === 'function') checkPremiumStatus(); 
    }
};

// 3. Atualize a função checkAnswer (Do Jogo) para dar a medalha
// Procure a função checkAnswer no seu código e adicione a linha do unlockAchievement
/* Na parte: if (itemValue === targetValue) { ... }
   Adicione: unlockAchievement('medal-vogais-master');
*/

// 4. Atualize a função simulatePurchase (Da Assinatura)
/* Na parte: localStorage.setItem('luminare_premium', 'true');
   Adicione: unlockAchievement('medal-supporter');
*/

// Função Extra: Resetar tudo (Para você testar)
function resetApp() {
    if(confirm("Tem certeza? Isso apagará todo o progresso.")) {
        localStorage.clear();
        location.reload(); // Recarrega a página zerada
    }
}


/* --- NAVEGAÇÃO E PERFIL --- */

// 1. Atualize a função navigateTo para lidar com a barra inferior
const oldNavigateToForMenu = navigateTo; 
navigateTo = function(screenId) {
    oldNavigateToForMenu(screenId); // Chama a lógica anterior (troca tela, checa premium, etc)

    // Atualiza a barra de navegação (Visual)
    updateBottomNav(screenId);
};

function updateBottomNav(screenId) {
    // Remove 'active' de todos
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

    // Adiciona 'active' baseado na tela
    if (screenId === 'screen-home' || screenId === 'screen-map') {
        document.getElementById('nav-home').classList.add('active');
    } else if (screenId === 'screen-activities') {
        document.getElementById('nav-activities').classList.add('active');
    } else if (screenId === 'screen-profile') {
        document.getElementById('nav-profile').classList.add('active');
    }
}

// 2. Função para Salvar Perfil
function saveProfile() {
    const nameInput = document.getElementById('input-name').value;
    if (nameInput.trim() === "") {
        alert("Por favor, digite um nome!");
        return;
    }

    // Salva no navegador
    localStorage.setItem('luminare_username', nameInput);
    
    alert("Perfil atualizado com sucesso!");
    
    // (Opcional) Se quiser atualizar textos na tela imediatamente:
    // document.querySelector('.profile-info h3').innerText = nameInput;
}

// 3. Ao carregar o app, carrega o nome salvo
document.addEventListener('DOMContentLoaded', () => {
    const savedName = localStorage.getItem('luminare_username');
    if (savedName) {
        const inputName = document.getElementById('input-name');
        if(inputName) inputName.value = savedName;
        
        // Atualiza na tela de conquistas se existir
        const profileNameDisplay = document.querySelector('.profile-info h3');
        if(profileNameDisplay) profileNameDisplay.innerText = savedName;
    }
});