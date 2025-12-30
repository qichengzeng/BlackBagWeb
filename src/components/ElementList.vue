<template>
  <div class="case-management-container">
    <!-- 左侧模块树 -->
    <div class="sidebar-card elegant-shadow">
      <div class="sidebar-header">
        <i class="icon-tree"></i>
        <h3 class="sidebar-title">模块树</h3>
        <el-tag size="small" type="info" effect="plain" class="sidebar-tag">树状视图</el-tag>
      </div>
      
      <div class="sidebar-content">
        <div class="search-wrapper">
          <el-input 
            v-model="filterText" 
            placeholder="请输入模块名称" 
            clearable
            class="tree-search-input"
            :prefix-icon="Search"
          />
          <el-divider class="tree-divider" />
        </div>
        
        <div class="tree-wrapper">
          <el-tree 
            ref="treeRef"
            highlight-current
            node-key='id'
            :expand-on-click-node='false'
            @current-change='moduleSelect'
            :current-node-key='selectNode'
            :filter-node-method="filterNode"
            :data='module_tree' 
            :props="{label: 'name', children: 'children'}" 
            class="elegant-tree"
          >
            <template #default="{ node, data }">
              <div class="custom-tree-node">
                <div class="node-content">
                  <i class="icon-folder-tree" :class="{ 
                    'icon-folder-tree-root': data.id < 0,
                    'icon-page-node': data.node_type === 'page',
                    'icon-module-node': data.node_type === 'module'
                  }"></i>
                  <el-tooltip :content="node.label" v-if='node.label.length > 14'>
                    <span class="node-label">{{ node.label.slice(0, 14) }}...</span>
                  </el-tooltip>
                  <span v-else class="node-label">{{ node.label }}</span>
                </div>
                <div class="node-actions">
                  <el-dropdown @command="controlCommand" trigger="click">
                    <el-button class="node-dropdown-btn" circle size="small">
                      <el-icon><Setting /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-if='permission.has_add_permission' :command="{ action: 'add', node: node }">
                          <el-icon><Plus /></el-icon>新增
                        </el-dropdown-item>
                        <el-dropdown-item v-if='permission.has_edit_permission && node.data.id > 0' divided :command="{ action: 'edit', node: node }">
                          <el-icon><EditPen /></el-icon>编辑
                        </el-dropdown-item>
                        <el-dropdown-item v-if='permission.has_delete_permission && node.data.id > 0' divided :command="{ action: 'delete', node: node }" class="danger-item">
                          <el-icon><Delete /></el-icon>删除
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
            </template>
          </el-tree>
        </div>
        
        <div class="tree-actions">
          <el-divider class="tree-divider" />
          <div class="tree-buttons">
            <el-button @click="expandAllNodes" class="tree-btn"  type='success'>
              <el-icon><Expand /></el-icon>全部展开
            </el-button>
            <el-button @click="collapseAllNodes" class="tree-btn" >
              <el-icon><Fold /></el-icon>全部折叠
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧主要内容区域 -->
    <div class="main-content">
      <!-- 搜索筛选区域 -->
      <el-card class="filter-card elegant-shadow" >
        <div class="filter-header">
          <div class="header-title-section">
            <i class="icon-search"></i>
            <h3 class="filter-title">元素筛选</h3>
            <el-tag size="small" type="info" effect="plain">模糊查询</el-tag>
          </div>
          <div class="header-action-section">
            <el-button class="reset-btn" @click="reset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
            <el-button type="primary" @click="search" class="search-btn">
              <el-icon><Search /></el-icon>查询
            </el-button>
          </div>
        </div>
        <div class="filter-form-wrapper">
          <el-form :model="elementSearch" class="filter-form">
            <el-row :gutter="24">
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item class="form-item-enhanced">
                  <div class="label-with-icon">
                    <i class="icon-id"></i>
                    <span>元素ID</span>
                  </div>
                  <el-input 
                    v-model="elementSearch.id" 
                    placeholder="请输入元素ID" 
                    clearable
                    class="input-elegant"
                  />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item class="form-item-enhanced">
                  <div class="label-with-icon">
                    <i class="icon-name"></i>
                    <span>元素名称</span>
                  </div>
                  <el-input 
                    v-model="elementSearch.name" 
                    placeholder="请输入元素名称" 
                    clearable
                    class="input-elegant"
                  />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item class="form-item-enhanced">
                  <div class="label-with-icon">
                    <i class="icon-creator"></i>
                    <span>创建人</span>
                  </div>
                  <el-select 
                    v-model="elementSearch.create_by" 
                    placeholder="请选择创建人" 
                    clearable 
                    filterable
                    class="select-elegant"
                  >
                    <el-option 
                      v-for="user_obj in user_list" 
                      :key="user_obj.id"
                      :label="user_obj.username" 
                      :value="user_obj.id" 
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item class="form-item-enhanced">
                  <div class="label-with-icon">
                    <i class="icon-updater"></i>
                    <span>更新人</span>
                  </div>
                  <el-select 
                    v-model="elementSearch.update_by" 
                    placeholder="请选择更新人" 
                    clearable 
                    filterable
                    class="select-elegant"
                  >
                    <el-option 
                      v-for="user_obj in user_list" 
                      :key="user_obj.id"
                      :label="user_obj.username" 
                      :value="user_obj.id" 
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-card>
      
      <!-- 主内容区域 -->
      <el-card class="content-card elegant-shadow">
        <div class="content-header">
          <div class="content-title-section">
            <div class="title-with-stats">
              <h3 class="content-title">元素列表</h3>
              <div class="stats-info">
                <div class="stat-item">
                  <span class="stat-label">总计</span>
                  <span class="stat-value">{{ module_list.count || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">当前页</span>
                  <span class="stat-value">{{ module_list.results ? module_list.results.length : 0 }}</span>
                </div>
              </div>
            </div>
            <el-button 
              v-if='permission.has_add_permission' 
              @click="addElement"  
              type='primary'
              class="add-btn"
            >
              <el-icon><Plus /></el-icon>新增元素
            </el-button>
          </div>
        </div>

        <!-- 数据表格 -->
        <div class="table-wrapper">
          <el-table 
            :max-height="'calc(100vh - 480px)'" 
            :data="module_list.results" 
            class="elegant-table" 
            :show-overflow-tooltip='true'
            :header-row-style="headerRowStyle"
            @row-click="handleRowClick"
          >
            <el-table-column 
              label="ID" 
              width="70" 
              prop="id"
              align="center"
              class-name="id-column"
            >
              <template #default="scope">
                <div class="id-cell">
                  {{ scope.row.id }}
                </div>
              </template>
            </el-table-column>
            
            <el-table-column 
              label="元素名称" 
              prop="name" 
              min-width="120" 
              align="center"
              class-name="name-column"
            />
            
            <el-table-column 
              label="元素类型" 
              prop="type" 
              width="100" 
              align="center"
              class-name="type-column"
            >
              <template #default="scope">
                <el-tag 
                  :type="scope.row.type === 'web' ? 'primary' : 'success'" 
                  effect="light"
                  class="type-tag"
                >
                  {{ scope.row.type }}
                </el-tag>
              </template>
            </el-table-column>
            
            <el-table-column 
              label="所属模块" 
              prop="module_name" 
              width="120" 
              align="center"
              class-name="module-column"
            />
            
            <el-table-column 
              label="创建信息" 
              width="200" 
              align="center"
              class-name="create-info-column"
            >
              <template #default="scope">
                <div class="create-info-cell">
                  <div class="user-info">
                    <i class="icon-user"></i>
                    <span class="user-name">{{ scope.row.create_by_name || '-' }}</span>
                  </div>
                  <div class="time-info">
                    <i class="icon-time"></i>
                    <span class="time">{{ formatTime(scope.row.create_time) }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column 
              label="更新信息" 
              width="200" 
              align="center"
              class-name="update-info-column"
            >
              <template #default="scope">
                <div class="update-info-cell">
                  <div class="user-info">
                    <i class="icon-user"></i>
                    <span class="user-name">{{ scope.row.update_by_name || '-' }}</span>
                  </div>
                  <div class="time-info">
                    <i class="icon-time"></i>
                    <span class="time">{{ formatTime(scope.row.update_time) }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column 
              align="center" 
              :width="calcMinWidth" 
              label="操作"
              class-name="action-column"
              fixed="right"
            >
              <template #default="scope">
                <div class="action-buttons">
                  <el-tooltip 
                    content="查看元素" 
                    placement="top" 
                    effect="dark"
                  >
                    <el-button 
                      type="success" 
                      v-if="permission.has_read_permission" 
                      class="action-btn view-btn"
                      @click.stop="viewElement(scope.row)"
                      circle
                    >
                      <el-icon><View /></el-icon>
                    </el-button>
                  </el-tooltip>
                  
                  <el-tooltip 
                    content="编辑元素" 
                    placement="top" 
                    effect="dark"
                  >
                    <el-button 
                      type="warning" 
                      v-if="permission.has_edit_permission" 
                      class="action-btn edit-btn"
                      @click.stop="editElement(scope.row)"
                      circle
                    >
                      <el-icon><EditPen /></el-icon>
                    </el-button>
                  </el-tooltip>
                  
                  <el-tooltip 
                    content="删除元素" 
                    placement="top" 
                    effect="dark"
                  >
                    <el-button 
                      type="danger" 
                      v-if="permission.has_delete_permission" 
                      @click.stop="deleteElement(scope.row.id)" 
                      class="action-btn delete-btn"
                      circle
                    >
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </el-tooltip>
                  
                  <el-tooltip 
                    content="选择元素" 
                    placement="top" 
                    effect="dark"
                  >
                    <el-button 
                      type="primary" 
                      v-if="isCanChoose === true" 
                      class="action-btn choose-btn"
                      @click.stop="chooseElementId(scope.row)"
                      circle
                    >
                      <el-icon><Pointer /></el-icon>
                    </el-button>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页组件 -->
        <div class="pagination-wrapper">
          <el-pagination
            :teleported='false'
            v-model:current-page="page_size_params.page"
            v-model:page-size="page_size_params.size"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="module_list.count"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            class="elegant-pagination"
            :background="true"
          />
        </div>
      </el-card>
    </div>
    
    <!-- 元素表单对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      :title="title" 
      width="960"
      class="elegant-dialog"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="elementSave" 
        label-position='top' 
        label-width="70px" 
        :disabled='elementView' 
        :rules="locRules" 
        ref='locRef'
        class="dialog-form"
      >
        <el-form-item  prop='name' class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-name-dialog"></i>
            元素名称
          </label>
          <el-input 
            v-model="elementSave.name" 
            autocomplete="off" 
            placeholder="请输入元素名称"
            class="dialog-input"
          />
        </el-form-item>
        
        <el-form-item  prop='page' class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-page-dialog"></i>
            所属模块
          </label>
          <el-cascader 
            placeholder="请选择所属模块" 
            collapse-tags 
            v-model='elementSave.page' 
            :options="module_page_list" 
            :props="editProps" 
            clearable
            class="dialog-cascader"
          />
        </el-form-item>
        
        <el-form-item  prop='type' class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-type-dialog"></i>
            元素类型
          </label>
          <el-select 
            v-model="elementSave.type" 
            placeholder="请选择元素类型"
            class="dialog-select"
          >
            <el-option label="web" value="web"></el-option>
            <el-option label="app" value="app"></el-option>
          </el-select>
        </el-form-item>
        
        <template v-if="elementSave.type === 'web'">
          <el-form-item  prop='web' class="dialog-form-item">
            <label class="dialog-label">
              <i class="icon-web-dialog"></i>
              Web元素
            </label>
            <Loc :tableData="elementSave.web" class="loc-component" />
          </el-form-item>
        </template>
        
        <template v-else-if="elementSave.type === 'app'">
          <el-form-item  prop='android' class="dialog-form-item">
            <label class="dialog-label">
              <i class="icon-android-dialog"></i>
              Android元素
            </label>
            <Loc :tableData="elementSave.android" class="loc-component" />
          </el-form-item>
          
          <el-form-item  prop='ios' class="dialog-form-item">
            <label class="dialog-label">
              <i class="icon-ios-dialog"></i>
              Ios元素
            </label>
            <Loc :tableData="elementSave.ios" class="loc-component" />
          </el-form-item>
        </template>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer" v-if='!elementView'>
          <el-button @click="editDialogVisible = false" class="dialog-cancel-btn">取消</el-button>
          <el-button 
            type="primary" 
            @click="save" 
            v-if='permission.has_add_permission || permission.has_edit_permission'
            class="dialog-confirm-btn"
          >
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 页面/模块编辑对话框 -->
    <el-dialog v-model="editNodeVisible" :title="nodeTitle" width='450' class="elegant-dialog">
      <div class="dialog-content">
        <el-form :model="nodeSave" label-position='top' :rules="nodeRules" ref='nodeRef' class="dialog-form" :disabled="nodeView">
          <el-form-item label="名称" prop='name' class="dialog-form-item">
            <label class="dialog-label">
              <i class="icon-module"></i>
              {{ nodeSave.node_type === 'module' ? '模块名称' : '页面名称' }}
            </label>
            <el-input v-model="nodeSave.name" autocomplete="off" :placeholder="`请输入${nodeSave.node_type === 'module' ? '模块' : '页面'}名称`" class="dialog-input"/>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer" v-if='!nodeView'>
          <el-button @click="editNodeVisible = false" class="dialog-cancel-btn">取消</el-button>
          <el-button type="primary" @click="saveNode" class="dialog-confirm-btn">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {mapState, mapActions} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh,
  Search,
  View, 
  Delete, 
  Plus, 
  EditPen, 
  Pointer,
  Setting,
  Expand,
  Fold
} from '@element-plus/icons-vue'
import Loc from './Loc.vue'
import * as common from '../utils/common.js'

export default{
  name: 'ElementManagement',
  computed:{
    ...mapState(['pathPermission', 'projectInfo']),
    calcMinWidth() {
      let visibleButtons = 0;
      if (this.permission.has_read_permission) visibleButtons += 1;
      if (this.permission.has_edit_permission) visibleButtons += 1;
      if (this.permission.has_delete_permission) visibleButtons += 1;
      if (this.isCanChoose) visibleButtons += 1;
      return Math.max(10, visibleButtons * 60);
    }
  },
  components: {
    Loc
  },
  emits: ['update:chooseElementVisible', 'setElementData'],
  data() {
    return {
      user_list: [],
      elementView: false,
      props: {
        multiple: true,
        emitPath: false,
        value: 'id',
        label: 'name',
      },
      editProps:{
        emitPath: false,
        value: 'id',
        label: 'name',
      },
      permission: {},
      elementSearch:{
        id: '',
        name: '',
        project: '',
        module: '',
        module_list: [],
        create_by: '',
        update_by: '',
      },
      page_size_params: {
        page: 1,
        size: 10,
      },
      count: 1,
      title: '新增元素',
      isAdd: true,
      editDialogVisible: false,
      module_list: [],
      module_page_list: [],
      ViewVisible: false,
      tmpElementSave: {},
      elementSave:{
        project: '',
        name: '',
        page: '',
        type: 'web',
        web: [],
        android: [],
        ios: [],
      },
      locRules: {
        name: [{
          required: true,
          message: '元素名称不能为空',
          trigger: 'blur',
        }],
        page: [{
          required: true,
          message: '请选择所属模块',
          trigger: 'change',
        }],
        type: [{
          required: true,
          message: '请选择元素类型',
          trigger: 'change',
        }],
      },
      // 树结构相关数据
      filterText: '',
      selectNode: 0,
      module_tree: [],
      nodeRules: {
        name: [{
          required: true,
          message: '名称不能为空',
          trigger: 'blur',
        }],
      },
      nodeSave:{
        project: '',
        name: '',
        plant: '',
        parent: 0,
        node_type: 'module', // 'module' 或 'page'
      },
      editNodeVisible: false,
      nodeTitle: '',
      nodeView: false,
      currentNode: {},
    }
  },
  props: {
    'isCanChoose': {
      type: Boolean,
      default: false,
    },
    'obj':{
      type: Object,
      defalut: {
        value: null
      }
    }
  },
  watch: {
    filterText(val) {
      if (this.$refs.treeRef) {
        this.$refs.treeRef.filter(val)
      }
    }
  },
  methods:{
    ...mapActions(['getRolePermission']),
    chooseElementId(data){
      this.$emit('setElementData', data)
    },
    
    headerRowStyle() {
      return {
        'font-weight': '600',
        'color': '#1a1a1a',
        'background-color': '#f8fafc',
        'border-bottom': '1px solid #e2e8f0',
        'height': '56px'
      }
    },
    
    handleRowClick(row, column, event) {
      const rows = document.querySelectorAll('.elegant-table .el-table__row')
      rows.forEach(r => r.classList.remove('active-row'))
      event.currentTarget.classList.add('active-row')
    },
    
    formatTime(time) {
      if (!time) return '-'
      return new Date(time).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-')
    },
    
    handleCurrentChange(){
      this.getElements()
    },
    
    handleSizeChange(){
      this.page_size_params.page = 1
      this.getElements()
    },
    
    search(){
      this.page_size_params.page = 1
      this.getElements()
    },
    
    reset(){
      for(let key in this.elementSearch){
        if(key === 'module_list'){
          continue
        }else{
          this.elementSearch[key] = ''
        }
      }
    },
    
    editElement(row_data){
      this.isAdd = false
      this.title = '编辑元素'
      this.elementView = false
      this.getElement(row_data.id)
      this.editDialogVisible = true
      this.$refs.locRef.resetFields();
    },
    
    viewElement(row_data){
      this.isAdd = false
      this.title = '查看元素'
      this.elementView = true
      this.getElement(row_data.id)
      this.editDialogVisible = true
    },
    
    addElement(){
      this.elementSave = {...this.tmpElementSave}
      this.elementSave.type = 'web'
      this.title = '新增元素'
      this.elementView = false
      this.editDialogVisible = true
      this.isAdd = true
      this.$refs.locRef.resetFields();
    },
    
    save(){
      if (this.elementSave.type ==='web' && common.hasEmptyValues(this.elementSave.web, ['by', 'value'])){
        ElMessage({message: "请完善Web元素定位表格，所有字段都必填", type: 'error'})
      }else if(this.elementSave.type ==='app' && common.hasEmptyValues(this.elementSave.android, ['by', 'value'])){
        ElMessage({message: "请完善Android元素定位表格，所有字段都必填", type: 'error'})
      }else if(this.elementSave.type ==='app' && common.hasEmptyValues(this.elementSave.ios, ['by', 'value'])){
        ElMessage({message: "请完善IOS元素定位表格，所有字段都必填", type: 'error'})
      }else if (this.isAdd){
        this.createElement()
      }else{
        this.updateElement()
      }
    },
    
    async createElement(){
      this.$refs['locRef'].validate(async (valid, fields)=>{
        if(valid){
          this.elementSave.project = this.projectInfo.id
          const response = await this.$api.createElement(this.elementSave)
          if(response.status === 201){
            this.editDialogVisible = false
            this.getElements()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    
    async updateElement(){
      this.$refs['locRef'].validate(async (valid, fields)=>{
        if(valid){
          this.elementSave.project = this.projectInfo.id
          const response = await this.$api.updateElement(this.elementSave.id, this.elementSave)
          if(response.status === 200){
            this.editDialogVisible = false
            this.getElements()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    
    async deleteElement(id){
      ElMessageBox.confirm(
        '确定删除此元素？删除后数据将无法恢复。',
        '确认删除',
        {
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          type: 'warning',
          confirmButtonClass: 'el-button--danger',
          customClass: 'confirm-dialog'
        }
      ).then(async() => {
        const response = await this.$api.deleteElement(id)
        if (response.status === 204){
          this.getElements()
          ElMessage({
            type: 'success',
            message: '删除成功',
          })
        }
      }).catch(() => {})
    },
    
    async getElement(id){
      const response = await this.$api.getElement(id)
      if (response.status === 200){
        this.elementSave = {...response.data.result}
      }
    },
    
    async getElements(){
      this.elementSearch.project = this.projectInfo.id
      this.elementSave.project = this.projectInfo.id
      this.elementSearch.module = this.elementSearch.module_list.join(',')
      const response = await this.$api.getElements(Object.assign(this.elementSearch, this.page_size_params))
      if (response.status === 200){
        this.module_list = {...response.data}
      }
    },
    
    // 树结构相关方法
    filterNode(value, data) {
      if (!value) return true
      return data?.name?.includes(value) || false
    },
    
    moduleSelect(node, data, $event){
      localStorage.setItem('element_node', JSON.stringify(node))
      this.elementSearch.module_list = this.getAllIds(node)
      this.getElements()
    },
    
    getAllPageIds(node) {
      const pageIds = []
      
      const traverse = (currentNode) => {
        if (currentNode.node_type === 'page') {
          pageIds.push(currentNode.id)
        } else if (currentNode.children) {
          currentNode.children.forEach(child => traverse(child))
        }
      }
      
      traverse(node)
      return pageIds
    },
    
    controlCommand(command){
      this.currentNode = command
      if(command.action === 'add'){
        this.editNodeVisible = true
        this.nodeView = false
        this.nodeTitle = '新增'
        
        // 根据当前节点设置新增的类型
        if (command.node.data.id < 0) {
          // 在产品下新增模块
          this.nodeSave = {
            project: this.projectInfo.id,
            name: '',
            plant: -command.node.data.id,
            parent: null,
            node_type: 'module'
          }
          this.nodeTitle = '新增模块'
        } else if (command.node.data.node_type === 'module') {
          // 在模块下新增页面
          this.nodeSave = {
            project: this.projectInfo.id,
            name: '',
            plant: command.node.data.plant_id,
            parent: command.node.data.id,
            node_type: 'page'
          }
          this.nodeTitle = '新增页面'
        }
      }else if(command.action === 'edit'){
        this.nodeSave = {...this.currentNode.node.data}
        this.editNodeVisible = true
        this.nodeView = false
        this.nodeTitle = this.currentNode.node.data.node_type === 'module' ? '编辑模块' : '编辑页面'
      }else if(command.action === 'delete'){
        this.deleteNode(this.currentNode.node.data)
      }
    },
    
    async saveNode(){
      this.$refs['nodeRef'].validate(async (valid, fields)=>{
        if (valid){
          if (this.currentNode.action === 'add'){
            if (this.nodeSave.node_type === 'module') {
              await this.createModule()
            } else {
              await this.createPage()
            }
          }else if(this.currentNode.action === 'edit'){
            if (this.nodeSave.node_type === 'module') {
              await this.updateModule()
            } else {
              await this.updatePage()
            }
          }
        }
      })
    },
    
    async createModule(){
      const response = await this.$api.createModule(this.nodeSave)
      if(response.status === 201){
        this.editNodeVisible = false
        this.getModulePage()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    
    async updateModule(){
      const response = await this.$api.updateModule(this.nodeSave.id, this.nodeSave)
      if(response.status === 200){
        this.editNodeVisible = false
        this.getModulePage()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    
    async createPage(){
      const pageData = {
        project: this.projectInfo.id,
        name: this.nodeSave.name,
        module: this.nodeSave.parent
      }
      const response = await this.$api.createPage(pageData)
      if(response.status === 201){
        this.editNodeVisible = false
        this.getModulePage()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    
    async updatePage(){
      const pageData = {
        project: this.projectInfo.id,
        name: this.nodeSave.name,
        module: this.nodeSave.parent || this.nodeSave.module
      }
      const response = await this.$api.updatePage(this.nodeSave.id, pageData)
      if(response.status === 200){
        this.editNodeVisible = false
        this.getModulePage()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    
    async deleteNode(node){
      const nodeType = node.node_type === 'module' ? '模块' : '页面'
      ElMessageBox.confirm(
        `确定删除此${nodeType}？删除后数据将无法恢复。`,
        '确认删除',
        {
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          type: 'warning',
          confirmButtonClass: 'el-button--danger',
          customClass: 'confirm-dialog'
        }
      ).then(async() => {
        let response
        if (node.node_type === 'module') {
          response = await this.$api.deleteModule(node.id)
        } else {
          response = await this.$api.deletePage(node.id)
        }
        
        if (response.status === 204){
          this.getModulePage()
          ElMessage({
            type: 'success',
            message: '删除成功',
          })
        }
      }).catch(() => {})
    },
    
    expandAllNodes() {
      const allNodes = this.$refs.treeRef.store._getAllNodes()
      allNodes.forEach(node => {
        node.expanded = true
      })
    },
    
    collapseAllNodes() {
      const allNodes = this.$refs.treeRef.store._getAllNodes()
      allNodes.forEach(node => {
        node.expanded = false
      })
    },
	
	getAllIds(node) {
	  if (!node) return []
	  const ids = [node.id]
	  if (node.children && Array.isArray(node.children)) {
	    node.children.forEach(child => {
	      ids.push(...this.getAllIds(child))
	    })
	  }
	  return ids
	},
	
	async getPlantModule(){
	  const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
	  if (response.status === 200){
	    this.module_tree = response.data.results
	  }
	},
  },
  created() {
    this.user_list = JSON.parse(localStorage.getItem('user_list'))
    if(this.obj){
      this.elementSearch.id = this.obj['value']
    }
	const node = JSON.parse(localStorage.getItem('element_node'))
	if (node) {
	  this.$nextTick(() => {
	    if (this.$refs.treeRef) {
	      this.$refs.treeRef.setCurrentKey(node.id)
	    }
	  })
	  this.elementSearch.module_list = this.getAllIds(node)
	}
    this.getRolePermission(this.pathPermission['/common/element']).then(res =>{
      this.permission = {...res.result}
    })
    this.getPlantModule()
    this.getElements()
    this.tmpElementSave = {...this.elementSave}
  },
}
</script>

<style scoped>
.case-management-container {
  width: 100%;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 20px 15px 15px 15px;
  box-sizing: border-box;
  display: flex;
  gap: 20px;
  min-height: calc(100vh - 75px);
  height: calc(100vh - 75px);
  max-height: calc(100vh - 75px);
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

/* 侧边栏样式 */
.sidebar-card {
  width: 320px;
  flex-shrink: 0;
  background: white;
  border: none;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-tree {
  display: inline-block;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 8px;
  position: relative;
}

.icon-tree::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 8px;
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
}

.icon-tree::after {
  content: '';
  position: absolute;
  top: 15px;
  left: 7px;
  width: 10px;
  height: 6px;
  background: white;
  clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
}

.sidebar-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  flex: 1;
}

.sidebar-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.search-wrapper {
  padding: 16px 24px 0;
}

.tree-search-input >>> .el-input__inner {
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  padding: 0 15px;
  box-shadow: none;
  transition: all 0.3s ease;
}

.tree-search-input >>> .el-input__inner:hover {
  border-color: #cbd5e1;
  background: white;
}

.tree-search-input >>> .el-input__inner:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.tree-divider {
  margin: 16px 0;
  border-color: #f1f5f9;
}

.tree-wrapper {
  flex: 1;
  padding: 0 24px;
  min-height: 0;
  overflow-y: auto;
}

.elegant-tree >>> .el-tree {
  background: transparent;
}

.elegant-tree >>> .el-tree-node__content {
  height: 40px;
  border-radius: 8px;
  margin-bottom: 4px;
  transition: all 0.3s ease;
}

.elegant-tree >>> .el-tree-node__content:hover {
  background: #f1f8ff;
}

.elegant-tree >>> .el-tree-node.is-current > .el-tree-node__content {
  background: #ebf5ff;
  position: relative;
}

.elegant-tree >>> .el-tree-node.is-current > .el-tree-node__content::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 0 2px 2px 0;
}

/* 修复：节点名称过长时设置按钮被隐藏的问题 */
.custom-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 8px;
  min-width: 0;
}

.node-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  overflow: hidden;
  min-width: 0;
  max-width: calc(100% - 40px);
}

.icon-folder-tree {
  width: 16px;
  height: 16px;
  background-size: contain;
  background-repeat: no-repeat;
  flex-shrink: 0;
}

.icon-folder-tree-root {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23f59e0b' d='M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z'/%3E%3C/svg%3E");
}

.icon-page-node {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%233b82f6' d='M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z'/%3E%3C/svg%3E");
}

.icon-module-node {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2310b981' d='M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z'/%3E%3C/svg%3E");
}

.node-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  color: #334155;
  min-width: 0;
}

.node-actions {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
  margin-left: 8px;
}

.elegant-tree >>> .el-tree-node__content:hover .node-actions {
  opacity: 1;
}

.node-dropdown-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: #94a3b8;
  transition: all 0.3s ease;
}

.node-dropdown-btn:hover {
  background: #f1f5f9;
  color: #64748b;
}

.danger-item {
  color: #ef4444;
}

.tree-actions {
  padding: 0 24px 20px;
}

.tree-buttons {
  display: flex;
  gap: 12px;
}

.tree-btn {
  flex: 1;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.tree-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateY(-1px);
}

.tree-btn .el-icon {
  margin-right: 6px;
  font-size: 14px;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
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

.icon-search {
  display: inline-block;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  position: relative;
}

.icon-search::before {
  content: '';
  position: absolute;
  top: 7px;
  left: 7px;
  width: 8px;
  height: 8px;
  border: 2px solid white;
  border-radius: 50%;
}

.icon-search::after {
  content: '';
  position: absolute;
  top: 15px;
  left: 15px;
  width: 6px;
  height: 2px;
  background: white;
  transform: rotate(45deg);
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

.header-action-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reset-btn {
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reset-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateY(-1px);
}

.reset-btn .el-icon {
  margin-right: 8px;
  font-size: 16px;
}

.search-btn {
  padding: 10px 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.search-btn .el-icon {
  margin-right: 8px;
  font-size: 16px;
}

/* 修改筛选区域的表单样式 */
.filter-form-wrapper {
  padding: 15px 24px 0px 24px;
}

.filter-form {
  margin-bottom: 0;
}

.form-item-enhanced {
  margin-bottom: 0;
  display: flex;
  align-items: center;
  min-height: 56px;
}

.label-with-icon {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  min-width: 80px;
  flex-shrink: 0;
  white-space: nowrap;
}

.icon-id,
.icon-name,
.icon-creator,
.icon-updater {
  width: 16px;
  height: 16px;
  display: inline-block;
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-id {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4-4h2v14h-2z'/%3E%3C/svg%3E");
}

.icon-name {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
}

.icon-creator {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
}

.icon-updater {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E");
}

/* 调整输入框和选择框样式 */
.input-elegant,
.select-elegant {
  flex: 1;
}

.input-elegant >>> .el-input__inner,
.select-elegant >>> .el-input__inner {
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  padding: 0 15px;
  box-shadow: none;
  transition: all 0.3s ease;
}

.input-elegant >>> .el-input__inner:hover,
.select-elegant >>> .el-input__inner:hover {
  border-color: #cbd5e1;
  background: white;
}

.input-elegant >>> .el-input__inner:focus,
.select-elegant >>> .el-input__inner:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 调整 el-form-item 的内部布局 */
.filter-form >>> .el-form-item__content {
  display: flex;
  align-items: center;
  flex: 1;
}

/* 内容卡片 */
.content-card {
  flex: 1;
  background: white;
  border: none;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  min-height: 0;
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
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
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

.add-btn {
  padding: 10px 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.add-btn .el-icon {
  margin-right: 8px;
  font-size: 16px;
}

/* 表格区域 */
.table-wrapper {
  flex: 1;
  padding: 0 24px;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.elegant-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: transparent;
  border-radius: 12px;
  overflow: hidden;
}

.elegant-table >>> .el-table__header-wrapper th {
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  font-weight: 600;
  color: #1a1a1a;
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 0;
}

.elegant-table >>> .el-table__header-wrapper .cell {
  padding: 0 16px;
}

.elegant-table >>> .el-table__body-wrapper .el-table__row {
  transition: all 0.3s ease;
}

.elegant-table >>> .el-table__body-wrapper .el-table__row:nth-child(even) {
  background: #f8fafc;
}

.elegant-table >>> .el-table__body-wrapper .el-table__row:hover {
  background: #f1f8ff;
  transform: translateX(4px);
}

.elegant-table >>> .el-table__body-wrapper .el-table__row.active-row {
  background: #ebf5ff;
  position: relative;
}

.elegant-table >>> .el-table__body-wrapper .el-table__row.active-row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
}

.elegant-table >>> .el-table__body-wrapper td {
  border-bottom: 1px solid #f1f5f9;
  padding: 16px 0;
  transition: all 0.3s ease;
}

.elegant-table >>> .el-table__body-wrapper .cell {
  padding: 0 16px;
}

.id-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  border-radius: 8px;
  font-weight: 600;
  color: #475569;
  margin: 0 auto;
}

.type-tag {
  font-weight: 500;
}

/* 创建信息单元格 */
.create-info-cell,
.update-info-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  justify-content: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #475569;
  font-size: 14px;
}

.icon-user {
  width: 14px;
  height: 14px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.user-name {
  font-weight: 500;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time-info {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 12px;
}

.time {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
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

.action-btn.view-btn:hover {
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}

.action-btn.edit-btn:hover {
  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
}

.action-btn.delete-btn:hover {
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
}

.action-btn.choose-btn:hover {
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.action-btn:active {
  transform: translateY(0) scale(0.95);
}

.action-btn.view-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.action-btn.edit-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.action-btn.delete-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.action-btn.choose-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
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
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 2px;
}

.elegant-dialog >>> .el-dialog__body {
  padding: 24px;
  max-height: 70vh;
  overflow-y: auto;
}

.dialog-form {
  margin: 0;
}

.dialog-form-item {
  margin-bottom: 20px;
}

.dialog-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

/* 对话框图标样式 */
.icon-name-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-page-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-type-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-web-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-android-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24c-2.86-1.21-6.08-1.21-8.94 0L5.65 5.67c-.19-.28-.55-.37-.84-.22-.3.16-.42.54-.26.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25c-.69 0-1.25-.56-1.25-1.25s.56-1.25 1.25-1.25 1.25.56 1.25 1.25-.56 1.25-1.25 1.25zm10 0c-.69 0-1.25-.56-1.25-1.25s.56-1.25 1.25-1.25 1.25.56 1.25 1.25-.56 1.25-1.25 1.25z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.icon-ios-dialog {
  width: 16px;
  height: 16px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.17 3.51 7.08 9.08 6.74c1.79.04 3.07 1.2 4.08 1.2 1.01 0 2.62-1.48 4.52-1.26 2.49.38 4.28 2.41 4.28 2.41-3.64 2.07-3.1 6.16.89 8.19-.03.05-.05.1-.08.15-1.01 1.5-1.58 2.23-2.72 3.59zM12.03 6.54c-.14-1.4.4-2.79 1.52-3.77 1.12-1 2.63-1.55 4-1.33.15 1.1-.34 2.22-1.28 3.1-1.08 1-2.39 1.53-3.71 1.36-.09-.04-.18-.08-.27-.13-.03-.01-.06-.02-.1-.03-.05-.02-.1-.03-.15-.04-.02 0-.04-.01-.06-.01-.09-.02-.18-.04-.27-.06-.1-.02-.19-.04-.29-.06-.01 0-.01 0-.02-.01-.05-.01-.1-.02-.15-.03z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.dialog-input >>> .el-input__inner,
.dialog-select >>> .el-input__inner,
.dialog-cascader >>> .el-input__inner {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  padding: 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.dialog-input >>> .el-input__inner:hover,
.dialog-select >>> .el-input__inner:hover,
.dialog-cascader >>> .el-input__inner:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dialog-input >>> .el-input__inner:focus,
.dialog-select >>> .el-input__inner:focus,
.dialog-cascader >>> .el-input__inner:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dialog-select,
.dialog-cascader {
  width: 100%;
}

.loc-component {
  width: 100%;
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

.dialog-confirm-btn {
  padding: 10px 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.dialog-confirm-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .case-management-container {
    padding: 16px;
    flex-direction: column;
  }
  
  .sidebar-card {
    width: 100%;
    margin-bottom: 20px;
  }
  
  .sidebar-content {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .search-wrapper {
    width: 100%;
  }
  
  .tree-wrapper {
    flex: 1;
    min-height: 300px;
  }
  
  .tree-actions {
    width: 100%;
    margin-top: 20px;
  }
}

@media screen and (max-width: 768px) {
  .case-management-container {
    padding: 12px;
  }
  
  .filter-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .header-title-section,
  .header-action-section {
    justify-content: center;
  }
  
  .filter-form .el-row .el-col {
    width: 100%;
    margin-bottom: 16px;
  }
  
  .form-item-enhanced {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 16px;
    min-height: auto;
  }
  
  .label-with-icon {
    margin-right: 0;
    margin-bottom: 8px;
    min-width: auto;
    width: 100%;
  }
  
  .input-elegant,
  .select-elegant {
    width: 100%;
  }
  
  .filter-form >>> .el-form-item__content {
    width: 100%;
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
  
  .add-btn {
    width: 100%;
  }
  
  .table-wrapper {
    overflow-x: auto;
  }
  
  .elegant-table {
    min-width: 800px;
  }
  
  .pagination-wrapper {
    padding: 15px 20px;
  }
  
  .elegant-dialog >>> .el-dialog {
    width: 90% !important;
    max-width: 500px;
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

.sidebar-card {
  animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-card {
  animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both;
}

.content-card {
  animation: slideInRight 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both;
}
</style>