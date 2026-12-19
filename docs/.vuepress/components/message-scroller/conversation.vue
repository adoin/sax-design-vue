<script setup lang="ts">
import { ref } from 'vue'
import type { AgentAttachment, AgentHistoryMessage } from 'sax-design-vue'

const messages = ref<AgentHistoryMessage[]>([
  {
    id: 'request',
    role: 'user',
    content: 'Help me prepare the weekly project report.',
  },
  {
    id: 'plan',
    role: 'assistant',
    content: 'I’ll start with progress and risks. Does this plan work for you?',
  },
])
const tasks = [
  'Review completed work',
  'Flag risks to the schedule',
  'Prioritize next week’s work',
  'Draft the report',
].map((title, index) => ({
  id: String(index),
  title,
  status: 'pending' as const,
}))
const status = ref<'pending' | 'approved' | 'rejected'>('pending')
const expanded = ref(false)
const draft = ref('')
const attachments = ref<AgentAttachment[]>([])
function send(text: string, files: AgentAttachment[]) {
  messages.value.push({
    id: String(messages.value.length),
    role: 'user',
    content: [text, ...files.map((file) => file.name)]
      .filter(Boolean)
      .join('\n'),
  })
  draft.value = ''
  attachments.value = []
}
</script>

<template>
  <div class="conversation">
    <s-message-scroller :items="messages" :height="440" :has-more="false">
      <template #message="{ item }">
        <s-message :role="item.role" :content="item.content" :actions="false">
          <span>{{ item.content }}</span>
          <s-plan-card
            v-if="item.id === 'plan'"
            v-model:expanded="expanded"
            title="Weekly report"
            :tasks="tasks"
            :status="status"
            @approve="status = 'approved'"
            @reject="status = 'rejected'"
          />
        </s-message>
      </template>
    </s-message-scroller>
    <s-chat-input
      v-model="draft"
      v-model:attachments="attachments"
      :voice-input="false"
      placeholder="Add project updates or suggest changes…"
      @submit="send"
    />
  </div>
</template>

<style scoped>
.conversation {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  width: 100%;
}
</style>
