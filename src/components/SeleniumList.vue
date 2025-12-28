<template>
  <!-- 查看函数体对话框 -->
  <el-dialog 
    v-model="viewSeleniumVisiable" 
    title="查看函数体" 
    width="900"
    class="elegant-dialog selenium-dialog"
    :close-on-click-modal="false"
  >
    <BodyEdit 
      :bind_case_data='[]' 
      v-model='script' 
      lang='python' 
      height="500px"
    ></BodyEdit>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="viewSeleniumVisiable = false" class="dialog-cancel-btn">
          关闭
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 主内容区域 -->
  <div class="selenium-management-container">
    <!-- 筛选卡片 -->
    <el-card class="filter-card elegant-shadow">
      <div class="filter-header">
        <div class="header-title-section">
          <i class="icon-selenium"></i>
          <h3 class="filter-title">Selenium操作筛选</h3>
          <el-tag size="small" type="info" effect="plain">快速筛选</el-tag>
        </div>
      </div>
      
      <div class="filter-form-wrapper">
        <div class="selenium-type-section">
          <div class="type-label">
            <i class="icon-type"></i>
            <span class="inline-label-text">操作类型</span>
          </div>
          <el-radio-group 
            v-model="seleniumSearch.type" 
            class="selenium-type-group"
            @change="getSeleniumKey"
          >
            <el-radio-button 
              v-for="(value, label) in SeleniumType" 
              :key="value"
              :value="value"
              class="type-radio-button"
            >
              {{ label }}
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>
    </el-card>

    <!-- 主内容卡片 -->
    <el-card class="content-card elegant-shadow">
      <div class="content-header">
        <div class="content-title-section">
          <div class="title-with-stats">
            <h3 class="content-title">Selenium操作列表</h3>
            <div class="stats-info">
              <div class="stat-item">
                <span class="stat-label">总计</span>
                <span class="stat-value">{{ selenium_results.count || 0 }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">当前页</span>
                <span class="stat-value">{{ selenium_results.results ? selenium_results.results.length : 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作列表区域 -->
      <div class="selenium-list-wrapper">
        <div class="selenium-list" v-if="selenium_results.results && selenium_results.results.length > 0">
          <el-card 
            v-for="obj in selenium_results.results" 
            :key="obj.id"
            class="selenium-item-card elegant-shadow"
          >
            <div class="selenium-item-header">
              <div class="item-tags">
                <el-tag 
                  type="success" 
                  effect="dark" 
                  size="large"
                  class="main-tag"
                >
                  Selenium
                </el-tag>
                <el-tag 
                  type="primary" 
                  effect="light" 
                  size="large"
                  class="name-tag"
                >
                  {{ obj.name }}
                </el-tag>
              </div>
              <div class="item-actions">
                <el-tooltip 
                  content="查看函数体" 
                  placement="top" 
                  effect="dark"
                >
                  <el-button 
                    type="success" 
                    @click="viewSelenium(obj)"
                    class="action-btn view-btn"
                    circle
                  >
                    <el-icon><View /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip 
                  v-if="isCanChoose" 
                  content="选择操作" 
                  placement="top" 
                  effect="dark"
                >
                  <el-button 
                    type="primary" 
                    @click="chooseSelenium(obj)"
                    class="action-btn choose-btn"
                    circle
                  >
                    <el-icon><Pointer /></el-icon>
                  </el-button>
                </el-tooltip>
              </div>
            </div>
            
            <div class="selenium-item-content">
              <div class="item-description">
                <i class="icon-desc"></i>
                <span class="desc-text">{{ obj.desc && obj.desc.length > 0 ? obj.desc[0] : '暂无描述' }}</span>
              </div>
            </div>
          </el-card>
        </div>
        
        <div v-else class="empty-state">
          <i class="icon-empty"></i>
          <p class="empty-text">暂无Selenium操作数据</p>
        </div>
      </div>

      <!-- 分页组件 -->
      <div class="pagination-wrapper">
        <el-pagination
          :teleported="false"
          v-model:current-page="page_size_params.page"
          v-model:page-size="page_size_params.size"
          :page-sizes="[10, 20, 30, 50]"
          :hide-on-single-page="false"
          layout="total, sizes, prev, pager, next, jumper"
          :total="selenium_results.count"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          class="elegant-pagination"
          :background="true"
        />
      </div>
    </el-card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import { View, Pointer } from '@element-plus/icons-vue'
import BodyEdit from './BodyEdit.vue'

export default {
  name: 'SeleniumManagement',
  computed: {
    ...mapState(['pathPermission', 'projectInfo']),
  },
  emits: ['update:chooseSeleniumVisible', 'setSeleniumData'],
  props: {
    'isCanChoose': {
      type: Boolean,
      default: false,
    },
  },
  components: {
    BodyEdit,
  },
  data() {
    return {
      SeleniumType: {
        '全部操作': 0,
        '浏览器操作': 1,
        '元素操作': 2,
        '鼠标操作': 3,
        '键盘操作': 4,
        '弹窗处理': 6,
        '窗口切换': 7,
        'Cookies操作': 8,
        'JavaScript执行': 9,
        '屏幕截图': 10,
        '下拉框处理': 11
      },
      viewSeleniumVisiable: false,
      script: '',
      selenium_results: [],
      permission: {},
      seleniumSearch: {
        name: '',
        find_equal: false,
        type: 0
      },
      page_size_params: {
        page: 1,
        size: 10,
      },
      count: 1,
    }
  },
  methods: {
    ...mapActions(['getRolePermission']),
    
    chooseSelenium(seleniumData) {
      this.$emit('update:chooseSeleniumVisible', false)
      this.$emit('setSeleniumData', seleniumData)
    },
    
    viewSelenium(row) {
      this.viewSeleniumVisiable = true
      this.script = row.script
    },
    
    handleCurrentChange() {
      this.getSeleniumKey()
    },
    
    handleSizeChange() {
      this.getSeleniumKey()
    },
    
    reset() {
      this.seleniumSearch.name = ''
    },
    
    search() {
      this.getSeleniumKey()
    },
    
    async getSeleniumKey() {
      try {
        const response = await this.$api.getSeleniumKey(Object.assign(this.seleniumSearch, this.page_size_params))
        if (response.status === 200) {
          this.selenium_results = { ...response.data }
        }
      } catch (error) {
        console.error('获取Selenium操作失败:', error)
      }
    },
  },
  created() {
    if (!this.isCanChoose) {
      this.getRolePermission(this.pathPermission[this.$route.path]).then(res => {
        this.permission = { ...res.result }
      })
    }
    
    this.getSeleniumKey()
  }
}
</script>

<style scoped>
.selenium-management-container {
  width: 100%;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 20px 15px 15px 15px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: calc(100vh - 80px);
}

/* 优雅阴影效果 */
.elegant-shadow {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06),
              0 1px 4px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.elegant-shadow:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1),
              0 2px 8px rgba(0, 0, 0, 0.12);
}

/* 筛选卡片 */
.filter-card {
  background: white;
  border: none;
  border-radius: 16px;
  overflow: hidden;
  flex-shrink: 0;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 24px 10px 24px;
  border-bottom: 1px solid #f1f5f9;
}

.header-title-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-selenium {
  display: inline-block;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-radius: 8px;
  position: relative;
}

.icon-selenium::before {
  content: 'S';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: bold;
  font-size: 12px;
}

.filter-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  background: linear-gradient(135deg, #1a1a1a 0%, #4a5568 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.filter-form-wrapper {
  padding: 20px 24px;
}

.selenium-type-section {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.type-label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 80px;
  padding-top: 8px;
}

.icon-type {
  width: 16px;
  height: 16px;
  display: inline-block;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM7.07 18.28c.43-.9 3.05-1.78 4.93-1.78s4.51.88 4.93 1.78C15.57 19.36 13.86 20 12 20s-3.57-.64-4.93-1.72zm11.29-1.45c-1.43-1.74-4.9-2.33-6.36-2.33s-4.93.59-6.36 2.33C4.62 15.49 4 13.82 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8c0 1.82-.62 3.49-1.64 4.83zM12 6c-1.94 0-3.5 1.56-3.5 3.5S10.06 13 12 13s3.5-1.56 3.5-3.5S13.94 6 12 6zm0 5c-.83 0-1.5-.67-1.5-1.5S11.17 8 12 8s1.5.67 1.5 1.5S12.83 11 12 11z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.inline-label-text {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  white-space: nowrap;
}

.selenium-type-group {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.type-radio-button >>> .el-radio-button__inner {
  border-radius: 10px !important;
  border: 1px solid #e2e8f0;
  padding: 8px 16px;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.type-radio-button >>> .el-radio-button__original-radio:checked + .el-radio-button__inner {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-color: transparent;
  color: white;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.type-radio-button >>> .el-radio-button__inner:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

/* 内容卡片 */
.content-card {
  flex: 1;
  background: white;
  border: none;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 280px)
}

.content-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
}

.content-title-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-with-stats {
  display: flex;
  align-items: center;
  gap: 20px;
}

.content-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  position: relative;
  padding-left: 16px;
}

.content-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 24px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-radius: 2px;
}

.stats-info {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.stat-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

/* Selenium列表区域 */
.selenium-list-wrapper {
  flex: 1;
  padding: 0 24px;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 470px);
}

.selenium-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
  gap: 16px;
  padding: 16px 0;
}

.selenium-item-card {
  border: none;
  border-radius: 12px;
  background: white;
  transition: all 0.3s ease;
  cursor: pointer;
}

.selenium-item-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
}

.selenium-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f1f5f9;
}

.item-tags {
  display: flex;
  align-items: center;
  gap: 10px;
}

.main-tag {
  font-weight: 600;
  border: none;
  border-radius: 20px;
  padding: 6px 12px;
}

.name-tag {
  border-radius: 20px;
  padding: 6px 12px;
  font-weight: 500;
  border: 1px solid #3b82f6;
}

.item-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  transition: all 0.3s ease;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.3s, height 0.3s;
}

.action-btn:hover {
  transform: translateY(-2px) scale(1.1);
}

.action-btn:hover::before {
  width: 100%;
  height: 100%;
}

.action-btn:active {
  transform: translateY(0) scale(0.95);
}

.action-btn.view-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
}

.action-btn.view-btn:hover {
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}

.action-btn.choose-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
}

.action-btn.choose-btn:hover {
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.action-btn .el-icon {
  color: white;
  font-size: 16px;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.selenium-item-content {
  padding: 16px;
}

.item-description {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.icon-desc {
  width: 16px;
  height: 16px;
  min-width: 16px;
  margin-top: 2px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.desc-text {
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
  flex: 1;
  word-break: break-word;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #94a3b8;
}

.icon-empty {
  display: block;
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2394a3b8' d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 7h2v2H7zm0 4h2v2H7zm4-4h2v2h-2zm0 4h2v2h-2zm4-4h2v2h-2zm0 4h2v2h-2z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: #94a3b8;
  margin: 0;
}

/* 分页组件样式 */
.pagination-wrapper {
  padding: 20px 24px;
  border-top: 1px solid #f1f5f9;
  flex-shrink: 0;
  display: block !important;
  min-height: 60px;
  background: white;
  z-index: 10;
  position: relative;
  opacity: 1 !important;
  visibility: visible !important;
}

.elegant-pagination {
  display: flex;
  justify-content: flex-end;
  visibility: visible !important;
  opacity: 1 !important;
}

.elegant-pagination >>> .el-pagination {
  display: flex;
  align-items: center;
}

.elegant-pagination >>> .el-pagination__total {
  color: #64748b;
  font-weight: 500;
  margin-right: 20px;
}

.elegant-pagination >>> .el-pagination__sizes {
  margin-right: 20px;
}

.elegant-pagination >>> .el-pagination__sizes .el-input .el-input__inner {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: white;
  box-shadow: none;
  height: 32px;
  line-height: 32px;
}

.elegant-pagination >>> .el-pagination__sizes .el-input .el-input__inner:hover {
  border-color: #cbd5e1;
}

.elegant-pagination >>> .el-pager li {
  border-radius: 8px;
  margin: 0 4px;
  border: 1px solid transparent;
  transition: all 0.3s ease;
  font-weight: 500;
  min-width: 36px;
  height: 36px;
  line-height: 36px;
}

.elegant-pagination >>> .el-pager li:not(.disabled):hover {
  color: #3b82f6;
  border-color: #3b82f6;
  background: white;
}

.elegant-pagination >>> .el-pager li.active {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border-color: transparent;
}

.elegant-pagination >>> .btn-prev,
.elegant-pagination >>> .btn-next {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: white;
  transition: all 0.3s ease;
  min-width: 36px;
  height: 36px;
  line-height: 36px;
}

.elegant-pagination >>> .btn-prev:hover:not(.disabled),
.elegant-pagination >>> .btn-next:hover:not(.disabled) {
  border-color: #3b82f6;
  color: #3b82f6;
}

.elegant-pagination >>> .el-pagination__jump {
  margin-left: 20px;
}

.elegant-pagination >>> .el-pagination__jump .el-input .el-input__inner {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  box-shadow: none;
  height: 32px;
  line-height: 32px;
}

.elegant-pagination >>> .el-pagination__jump .el-input .el-input__inner:hover {
  border-color: #cbd5e1;
}

/* 对话框样式 */
.elegant-dialog >>> .el-dialog {
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.elegant-dialog >>> .el-dialog__header {
  padding: 24px 24px 0;
  margin: 0;
}

.elegant-dialog >>> .el-dialog__title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 12px;
}

.elegant-dialog >>> .el-dialog__title::before {
  content: '';
  width: 4px;
  height: 24px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-radius: 2px;
}

.elegant-dialog >>> .el-dialog__body {
  padding: 24px;
}

.elegant-dialog >>> .el-dialog__footer {
  padding: 16px 24px 24px;
  border-top: 1px solid #f1f5f9;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-cancel-btn {
  padding: 10px 24px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.dialog-cancel-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateY(-1px);
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .selenium-management-container {
    padding: 16px;
  }
  
  .filter-card .filter-header,
  .filter-card .filter-form-wrapper,
  .content-card .content-header,
  .content-card .selenium-list-wrapper {
    padding: 16px 20px;
  }
  
  .selenium-list {
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  }
}

@media screen and (max-width: 992px) {
  .selenium-list {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

@media screen and (max-width: 768px) {
  .selenium-management-container {
    padding: 12px;
  }
  
  .selenium-type-section {
    flex-direction: column;
    gap: 12px;
  }
  
  .selenium-list {
    grid-template-columns: 1fr;
  }
  
  .content-card .content-header .content-title-section {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .title-with-stats {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .stats-info {
    justify-content: center;
  }
  
  .selenium-item-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .item-actions {
    align-self: flex-end;
  }
}

@media screen and (max-width: 576px) {
  .selenium-type-group {
    flex-direction: column;
  }
  
  .type-radio-button {
    width: 100%;
  }
  
  .type-radio-button >>> .el-radio-button__inner {
    width: 100%;
    text-align: center;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.filter-card {
  animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.content-card {
  animation: slideInRight 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both;
}

.selenium-item-card {
  animation: fadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.selenium-item-card:nth-child(1) { animation-delay: 0.1s; }
.selenium-item-card:nth-child(2) { animation-delay: 0.15s; }
.selenium-item-card:nth-child(3) { animation-delay: 0.2s; }
.selenium-item-card:nth-child(4) { animation-delay: 0.25s; }
.selenium-item-card:nth-child(5) { animation-delay: 0.3s; }
.selenium-item-card:nth-child(6) { animation-delay: 0.35s; }
.selenium-item-card:nth-child(7) { animation-delay: 0.4s; }
.selenium-item-card:nth-child(8) { animation-delay: 0.45s; }
.selenium-item-card:nth-child(9) { animation-delay: 0.5s; }
.selenium-item-card:nth-child(10) { animation-delay: 0.55s; }
</style>