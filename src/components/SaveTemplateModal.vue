<template>
    <Transition name="fade">
        <div v-if="show" class="modal-overlay" @click.self="emit('close')">
            <div class="modal-card">
                <header class="modal-header">
                    <div class="header-content">
                        <h2 class="modal-title">Save Card Template</h2>
                        <p class="modal-subtitle">Configure metadata for your event design</p>
                    </div>
                    <button class="modal-close" @click="emit('close')">✕</button>
                </header>

                <form class="modal-form" @submit.prevent="onSave">
                    <div class="form-grid">
                        <!-- Card Type -->
                        <div class="form-group">
                            <label class="form-label">Card Type</label>
                            <input v-model="formData.cardType" type="text" placeholder="e.g. SINGLE, DOUBLE, FAMILY"
                                required class="form-input" />
                        </div>

                        <!-- Purpose -->
                        <div class="form-group">
                            <label class="form-label">Purpose</label>
                            <select v-model="formData.purpose" class="form-select" required>
                                <option value="invitation">Invitation</option>
                                <option value="contribution">Contribution</option>
                                <option value="save_the_date">Save the Date</option>
                            </select>
                        </div>

                        <!-- Capacity -->
                        <div class="form-group full-width">
                            <label class="form-label">Capacity (People)</label>
                            <input v-model.number="formData.capacity" type="number" min="1" required
                                class="form-input" />
                        </div>

                        <!-- Clear At (Checkpoints) -->
                        <div class="form-group full-width">
                            <label class="form-label">
                                Checkpoints to Clear (clearAt)
                                <span class="required-badge">*</span>
                            </label>
                            <div class="checkbox-group">
                                <label v-for="cp in checkpoints" :key="cp.id" class="checkbox-item">
                                    <input type="checkbox" :value="cp.id" v-model="formData.clearAt"
                                        class="checkbox-input" />
                                    <span class="checkbox-label">{{ cp.name }}</span>
                                </label>
                                <p v-if="!checkpoints.length" class="empty-hint">No checkpoints found for this event.
                                </p>
                            </div>
                        </div>
                    </div>

                    <footer class="modal-footer">
                        <button type="button" class="btn btn-secondary" @click="emit('close')">Cancel</button>
                        <button type="submit" class="btn btn-primary" :disabled="loading || !isValid">
                            {{ loading ? 'Saving...' : 'Save Template' }}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { reactive, watch, computed } from 'vue'

const props = defineProps({
    show: Boolean,
    loading: Boolean,
    checkpoints: {
        type: Array,
        default: () => []
    },
    initialData: {
        type: Object,
        default: () => ({})
    }
})

const emit = defineEmits(['close', 'save'])

const formData = reactive({
    cardType: '',
    purpose: 'invitation',
    capacity: 1,
    clearAt: []
})

const isValid = computed(() => {
    return formData.cardType &&
        formData.purpose &&
        formData.capacity > 0 &&
        formData.clearAt.length > 0
})

function onSave() {
    if (isValid.value) {
        emit('save', { ...formData })
    }
}

// Reset or pre-fill form when opened
watch(() => props.show, (isShowing) => {
    if (isShowing) {
        formData.cardType = props.initialData.type || ''
        formData.purpose = props.initialData.purpose || 'invitation'
        formData.capacity = props.initialData.capacity || 1
        formData.clearAt = props.initialData.clearAt ? [...props.initialData.clearAt] : []
    }
})
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.modal-card {
    width: 100%;
    max-width: 480px;
    background: var(--ink-900);
    border: 1px solid var(--border);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
    animation: modalScale 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalScale {
    from {
        opacity: 0;
        transform: scale(0.95) translateY(10px);
    }

    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

.modal-header {
    padding: 24px 28px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
}

.modal-title {
    font-family: 'DM Serif Display', serif;
    font-size: 22px;
    color: var(--text);
    margin: 0;
}

.modal-subtitle {
    font-size: 13px;
    color: var(--muted);
    margin: 4px 0 0;
}

.modal-close {
    background: transparent;
    border: none;
    color: var(--muted);
    cursor: pointer;
    font-size: 18px;
    padding: 4px;
}

.modal-form {
    padding: 28px;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.full-width {
    grid-column: span 2;
}

.form-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--muted);
    font-family: 'JetBrains Mono', monospace;
}

.form-input,
.form-select {
    background: var(--ink-800);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px 14px;
    color: var(--text);
    font-size: 14px;
    transition: all 0.2s;
    outline: none;
}

.form-input:focus,
.form-select:focus {
    border-color: var(--accent);
    background: var(--ink-700);
}

.modal-footer {
    margin-top: 32px;
    display: flex;
    gap: 12px;
}

.btn {
    flex: 1;
    padding: 12px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: 'DM Sans', sans-serif;
}

.btn-primary {
    background: var(--accent);
    color: var(--ink-950);
}

.btn-primary:hover {
    background: var(--accent-dim);
    box-shadow: 0 4px 16px rgba(232, 255, 90, 0.2);
}

.btn-secondary {
    background: var(--ink-800);
    color: var(--text);
    border: 1px solid var(--border);
}

.btn-secondary:hover {
    background: var(--ink-700);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.checkbox-group {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    max-height: 120px;
    overflow-y: auto;
    padding: 12px;
    background: var(--ink-800);
    border: 1px solid var(--border);
    border-radius: 10px;
    margin-top: 4px;
}

.checkbox-item {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 4px 0;
}

.checkbox-input {
    width: 16px;
    height: 16px;
    accent-color: var(--accent);
    cursor: pointer;
}

.checkbox-label {
    font-size: 13px;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.empty-hint {
    grid-column: span 2;
    font-size: 11px;
    color: var(--muted);
    text-align: center;
    padding: 10px;
}

.checkbox-group.invalid {
    border-color: #ff5555;
    background: rgba(255, 85, 85, 0.05);
}

.error-text {
    font-size: 11px;
    color: #ff5555;
    margin: 4px 0 0;
    font-weight: 500;
}

.required-badge {
    color: #ff5555;
    margin-left: 2px;
}

.btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    filter: grayscale(1);
}
</style>
