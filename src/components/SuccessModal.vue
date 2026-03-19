<template>
    <Transition name="fade-scale">
        <div v-if="show" class="success-overlay" @click.self="emit('confirm')">
            <div class="success-card">
                <div class="success-icon-wrap">
                    <div class="success-ring" />
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" class="success-check">
                        <path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round"
                            stroke-linejoin="round" />
                    </svg>
                </div>

                <div class="success-content">
                    <h2 class="success-title">Success!</h2>
                    <p class="success-msg">Your card template has been safely saved to the cloud.</p>
                </div>

                <button class="success-btn" @click="emit('confirm')">
                    Sweet, thanks!
                </button>
            </div>
        </div>
    </Transition>
</template>

<script setup>
const props = defineProps({
    show: Boolean
})

const emit = defineEmits(['confirm'])
</script>

<style scoped>
.success-overlay {
    position: fixed;
    inset: 0;
    background: rgba(10, 10, 15, 0.85);
    backdrop-filter: blur(12px);
    z-index: 3000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.success-card {
    width: 100%;
    max-width: 360px;
    background: var(--ink-900);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 32px;
    text-align: center;
    box-shadow: 0 32px 80px rgba(0, 0, 0, 0.6);
}

.success-icon-wrap {
    position: relative;
    width: 72px;
    height: 72px;
    margin: 0 auto 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent);
}

.success-ring {
    position: absolute;
    inset: 0;
    border: 2px solid var(--accent);
    border-radius: 50%;
    opacity: 0.2;
    animation: ringScale 2s infinite;
}

@keyframes ringScale {
    0% {
        transform: scale(1);
        opacity: 0.3;
    }

    100% {
        transform: scale(1.4);
        opacity: 0;
    }
}

.success-check {
    filter: drop-shadow(0 0 12px var(--accent));
}

.success-title {
    font-family: 'DM Serif Display', serif;
    font-size: 28px;
    color: var(--text);
    margin: 0 0 8px;
    letter-spacing: -0.01em;
}

.success-msg {
    font-size: 14px;
    color: var(--muted);
    line-height: 1.6;
    margin: 0 0 32px;
}

.success-btn {
    width: 100%;
    padding: 14px;
    background: var(--accent);
    color: var(--ink-950);
    border: none;
    border-radius: 14px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
}

.success-btn:hover {
    background: #f0ff8c;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(232, 255, 90, 0.3);
}

.success-btn:active {
    transform: translateY(0);
}

/* Transitions */
.fade-scale-enter-active,
.fade-scale-leave-active {
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-scale-enter-from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
}

.fade-scale-leave-to {
    opacity: 0;
    transform: scale(1.05);
}
</style>
