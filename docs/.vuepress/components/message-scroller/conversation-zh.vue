<script setup lang="ts">
import { ref } from 'vue'
import type { AgentAttachment, AgentHistoryMessage } from 'sax-design-vue'

const messages = ref<AgentHistoryMessage[]>([
  { id: 'request', role: 'user', content: '帮我整理一份项目周报。' },
  {
    id: 'plan',
    role: 'assistant',
    content: '我会先梳理进展和风险。你看看这个安排合适吗？',
  },
])
const tasks = [
  '核对本周完成的事项',
  '标出延期风险',
  '安排下周优先级',
  '生成汇报初稿',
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
            title="项目周报"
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
      placeholder="补充项目进展或修改意见…"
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
