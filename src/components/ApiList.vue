<template>
  <!-- 模块编辑对话框 -->
  <el-dialog v-model="editModuleVisible" :title="moduleTitle" width='450' class="elegant-dialog">
    <div class="dialog-content">
      <el-form :model="moduleSave" label-position='top' :rules="moduleRules" ref='moduleRef' class="dialog-form" :disabled="moduleView">
        <el-form-item prop='name' class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-module"></i>
            模块名称
          </label>
          <el-input v-model="moduleSave.name" autocomplete="off" placeholder="请输入模块名称" class="input" size='large'/>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <span class="dialog-footer" v-if='!moduleView'>
        <el-button @click="editModuleVisible = false" class="dialog-cancel-btn">取消</el-button>
        <el-button type="primary" @click="save" class="dialog-confirm-btn">保存</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 用例编辑对话框 -->
  <el-dialog v-model="editCaseVisible" :title="title" width="450" :close-on-click-modal='false' class="elegant-dialog">
    <div class="dialog-content">
      <el-form :model="caseForm" label-position='top' :disabled='caseView' :rules="caseRules" ref='caseRef' class="dialog-form">
        <el-form-item label="用例名称" prop="name" class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-case"></i>
            用例名称
          </label>
          <el-input v-model="caseForm.name" autocomplete="off" placeholder="请输入用例名称" class="input" size='large'/>
        </el-form-item>
        
        <el-form-item label="所属模块" prop='module' class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-folder"></i>
            所属模块
          </label>
          <el-cascader 
            placeholder='请选择或输入模块名称' 
            collapse-tags 
            v-model="caseForm.module" 
            :options="plant_module_list" 
            :props="moduleEditProps" 
            clearable
            filterable
            class="dialog-cascader"
          />
        </el-form-item>
        
        <el-form-item label="用例标签" prop="tag" class="dialog-form-item">
          <label class="dialog-label">
            <i class="icon-tag-dialog"></i>
            用例标签
          </label>
          <el-select v-model="caseForm.tag" placeholder="请选择用例标签" clearable multiple class="select"
            size='large'
            popper-class='select-dropdown-rounded'>
            <el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    
    <template #footer>
      <span class="dialog-footer" v-if='!caseView'>
        <el-button @click="editCaseVisible = false" class="dialog-cancel-btn">取消</el-button>
        <el-button type="primary" v-if='title === "新增用例"' @click="createCase" class="dialog-confirm-btn">确认</el-button>
        <el-button type="primary" v-if='title === "编辑用例"' @click="updateCase" class="dialog-confirm-btn">确认</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 主容器 -->
  <div class="api-management-container">
    <div class="tab-content-wrapper">
      <el-container class="tab-container">
        <!-- 左侧树形结构 -->
        <el-aside width="320px" class="tree-aside">
          <el-card class="tree-card elegant-shadow">
            <div class="tree-card-content">
              <div class="tree-header">
                <h3 class="tree-title">服务模块树</h3>
                <el-tag size="small" type="info" effect="plain">层级导航</el-tag>
              </div>
              <el-input 
                v-model="filterServiceText" 
                placeholder="请输入模块名称" 
                class="input" size='large'
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-divider style='margin-bottom: 10px; margin-top: 10px'></el-divider>
              <div class="tree-wrapper">
                <el-tree 
                  ref="treeRef"
                  highlight-current
                  node-key='id'
                  :expand-on-click-node='false'
                  @current-change='moduleServiceSelect'
                  :current-node-key='selectServiceNode'
                  :filter-node-method="filterServiceNode"
                  :data='serviceModuleTree' 
                  :props="{label: 'name'}" 
                  class="custom-tree"
                >
                  <template #default="{ node, data }">
                    <div class="custom-tree-node">
                      <div class="node-content">
                        <i :class="getNodeIcon(data)" class="node-icon"></i>
                        <el-tooltip 
                          :content="node.label" 
                          placement="bottom" 
                          effect="dark"
                          v-if='node.label.length > 13'
                        >
                          <span class="node-label">{{ node.label.slice(0, 13) }}...</span>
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
                                <el-icon><Plus /></el-icon>新增模块
                              </el-dropdown-item>
                              <el-dropdown-item v-if='permission.has_edit_permission && node.data.id > 0' divided :command="{ action: 'edit', node: node }">
                                <el-icon><EditPen /></el-icon>编辑模块
                              </el-dropdown-item>
                              <el-dropdown-item v-if='permission.has_delete_permission && node.data.id > 0' divided :command="{ action: 'delete', node: node }" class="danger-item">
                                <el-icon><Delete /></el-icon>删除模块
                              </el-dropdown-item>
                            </el-dropdown-menu>
                          </template>
                        </el-dropdown>
                      </div>
                    </div>
                  </template>
                </el-tree>
              </div>
            </div>
            <el-divider style='margin: 0px'></el-divider>
            <div class="tree-footer">
              <div class="tree-actions">
                <el-button 
                  @click="expandServiceAllNodes" 
                  plain
                  class="tree-action-btn"
                >
                  <el-icon><Expand /></el-icon>全部展开
                </el-button>
                <el-button 
                  @click="collapseServiceAllNodes" 
                  plain
                  class="tree-action-btn"
                >
                  <el-icon><Fold /></el-icon>全部折叠
                </el-button>
              </div>
            </div>
          </el-card>
        </el-aside>
        
        <!-- 右侧内容区域 -->
        <el-main class="content-main">
          
          <!-- 搜索筛选区域 -->
          <el-card class="filter-card elegant-shadow">
            <div class="filter-header">
              <div class="header-title-section">
                <i class="icon-search"></i>
                <h3 class="filter-title">接口筛选</h3>
                <el-tag size="small" type="info" effect="plain">精准查询</el-tag>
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
              <el-form :model="apiSearch" class="filter-form inline-form">
                <el-row :gutter="24">
                  <!-- 第一行 -->
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-name"></i>
                        <span class="inline-label-text">接口名称</span>
                      </div>
                      <el-input 
                        v-model="apiSearch.name" 
                        placeholder="请输入接口名称" 
                        clearable
                        class="input" size='large'
                      />
                    </el-form-item>
                  </el-col>
                  
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-url"></i>
                        <span class="inline-label-text">接口地址</span>
                      </div>
                      <el-input 
                        v-model="apiSearch.url" 
                        placeholder="请输入接口地址" 
                        clearable
                       class="input" size='large'
                      />
                    </el-form-item>
                  </el-col>
                  
                  <!-- 第二行 -->
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-method"></i>
                        <span class="inline-label-text">请求方法</span>
                      </div>
                      <el-select 
                        v-model="apiSearch.method" 
                        placeholder="请选择请求方法" 
                        clearable
                        class="select"
                        size='large'
                        popper-class='select-dropdown-rounded'
                        
                      >
                        <el-option 
                          v-for="http_method in methods" 
                          :key="http_method"
                          :label="http_method" 
                          :value="http_method" 
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-case"></i>
                        <span class="inline-label-text">关联用例</span>
                      </div>
                      <el-select 
                        v-model="apiSearch.is_autoed" 
                        placeholder="请选择" 
                        clearable
                       class="select"
                       size='large'
                       popper-class='select-dropdown-rounded'
                       
                        
                      >
                        <el-option label="是" :value="true" />
                        <el-option label="否" :value="false" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-status"></i>
                        <span class="inline-label-text">接口状态</span>
                      </div>
                      <el-select 
                        v-model="apiSearch.status" 
                        placeholder="请选择接口状态" 
                        clearable
                        filterable
                        class="select"
                        size='large'
                        popper-class='select-dropdown-rounded'
                        
                      >
                        <el-option 
                          v-for="(value, label) in api_status" 
                          :key="value"
                          :label="label" 
                          :value="value" 
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-creator"></i>
                        <span class="inline-label-text">创建人</span>
                      </div>
                      <el-select 
                        v-model="apiSearch.create_by" 
                        placeholder="请选择创建人" 
                        clearable
                        filterable
                        class="select"
                        size='large'
                        popper-class='select-dropdown-rounded'
                        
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
                  
                  <!-- 第三行 -->
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item class="inline-form-item">
                      <div class="inline-label-wrapper">
                        <i class="icon-updater"></i>
                        <span class="inline-label-text">更新人</span>
                      </div>
                      <el-select 
                        v-model="apiSearch.update_by" 
                        placeholder="请选择更新人" 
                        clearable
                        filterable
                        class="select"
                        size='large'
                        popper-class='select-dropdown-rounded'
                        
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
                  <h3 class="content-title">接口列表</h3>
                  <div class="stats-info">
                    <div class="stat-item">
                      <span class="stat-label">总计</span>
                      <span class="stat-value">{{ api_list.count || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">当前页</span>
                      <span class="stat-value">{{ api_list.results ? api_list.results.length : 0 }}</span>
                    </div>
                  </div>
                </div>
                <div class="content-actions">
                  <el-button 
                    v-if='permission.has_add_permission' 
                    @click="addApi" 
                    type='primary'
                    class="add-btn"
                  >
                    <el-icon><Plus /></el-icon>新增
                  </el-button>
                  <el-button 
                    v-if='permission.has_add_permission' 
                    @click="apiExportVisible = true" 
                    type='primary'
                    class="import-btn"
                  >
                    <el-icon><UploadFilled /></el-icon>导入
                  </el-button>
                </div>
              </div>
            </div>
          
            <!-- 数据表格 -->
            <div class="table-wrapper">
              <el-table 
                :data="api_list.results" 
                :max-height="'calc(100vh - 530px)'" 
                class="elegant-table"
                :header-row-style="headerRowStyle"
                @row-click="handleRowClick"
              >
                <el-table-column 
                  label="序号" 
                  width="70" 
                  type="index" 
                  align="center"
                  class-name="index-column"
                >
                  <template #default="scope">
                    <div class="index-cell">
                      {{ scope.$index + 1 + (page_size_params.page - 1) * page_size_params.size }}
                    </div>
                  </template>
                </el-table-column>
                
                <el-table-column 
                  label="接口名称" 
                  prop="name" 
                  min-width="200" 
                  align="center"
                  class-name="name-column"
                />
                
                <el-table-column 
                  label="接口状态" 
                  prop="status_name" 
                  width="110" 
                  align="center"
                  class-name="status-column"
                >
                  <template #default="scope">
                    <el-tag 
                      v-if='scope.row.status ===1' 
                      color='#67C23A' 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===2' 
                      color="#409EFF" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===3' 
                      color="#909399" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===4' 
                      color="#409EFF" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===5' 
                      color="#409EFF" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===6' 
                      color="#E6A23C" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===7' 
                      color="#67C23A" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===8' 
                      color="#F93E3E" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===9' 
                      color="#E6A23C" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.status ===10' 
                      color="#909399" 
                      effect='dark'
                      class="status-tag"
                    >
                      {{ scope.row.status_name }}
                    </el-tag>
                  </template>
                </el-table-column>
                
                <el-table-column 
                  label="请求方法" 
                  prop="method" 
                  width="130" 
                  align="center"
                  class-name="method-column"
                >
                  <template #default="scope">
                    <el-tag 
                      v-if='scope.row.method ==="GET"' 
                      color='#409EFF' 
                      effect='dark'
                      class="method-tag"
                    >
                      GET
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="POST"' 
                      color="#49CC90" 
                      effect='dark'
                      class="method-tag"
                    >
                      POST
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="DELETE"' 
                      color="#F93E3E" 
                      effect='dark'
                      class="method-tag"
                    >
                      DELETE
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="PUT"' 
                      color="#FCA130" 
                      effect='dark'
                      class="method-tag"
                    >
                      PUT
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="PATCH"' 
                      color="#50E3C2" 
                      effect='dark'
                      class="method-tag"
                    >
                      PATCH
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="HEAD"' 
                      color="#9012FE" 
                      effect='dark'
                      class="method-tag"
                    >
                      HEAD
                    </el-tag>
                    <el-tag 
                      v-if='scope.row.method ==="OPTIONS"' 
                      color="#2B6CB0" 
                      effect='dark'
                      class="method-tag"
                    >
                      OPTIONS
                    </el-tag>
                  </template>
                </el-table-column>
                
                <el-table-column 
                  label="接口地址" 
                  prop="url" 
                  min-width="200" 
                  align="center"
                  class-name="url-column"
                >
                  <template #default="scope">
                    <div class="url-cell">
                      <!-- 复制按钮在上 -->
                      <div class="copy-action-row">
                        <el-link 
                          type="primary" 
                          @click="copyUrl(scope.row.url)" 
                          class="copy-link"
                          :underline="false"
                        >
                          <el-icon class="copy-icon">
                            <CopyDocument />
                          </el-icon>
                        </el-link>
                      </div>
                      <!-- URL地址在下 -->
                      <div class="url-text-row">
                        <span class="url-text">{{ scope.row.url }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                
                <el-table-column 
                  label="关联用例" 
                  prop="case_num" 
                  width="120" 
                  align="center"
                  class-name="case-column"
                >
                  <template #default="scope">
                    <el-popover
                      placement="bottom"
                      trigger="hover"
                      width="300"
                      v-if="scope.row.case_info && scope.row.case_info.length > 0"
                    >
                      <template #reference>
                        <span class="case-count">
                          <el-tag type="primary" effect="plain">
                            {{ scope.row.case_info.length }}
                          </el-tag>
                        </span>
                      </template>
                      <div class="case-popover">
                        <div 
                          v-for="(case_obj, index) in scope.row.case_info" 
                          :key="case_obj.id"
                          class="case-item"
                          @click="jumpCase(case_obj.id)"
                        >
                          <span class="case-index">{{ index + 1 }}.</span>
                          <span class="case-name">{{ case_obj.name }}</span>
                        </div>
                      </div>
                    </el-popover>
                    <span v-else class="case-empty">-</span>
                  </template>
                </el-table-column>
                
                <!-- 创建信息列 -->
                <el-table-column 
                  label="创建信息" 
                  width="180" 
                  align="center"
                  class-name="create-info-column"
                >
                  <template #default="scope">
                    <div class="info-cell">
                      <div class="info-user">
                        <i class="icon-user"></i>
                        <span class="user-name">{{ scope.row.create_by_name || '-' }}</span>
                      </div>
                      <div class="info-time">
                        <i class="icon-time-small"></i>
                        <span class="time-text">{{ formatTime(scope.row.create_time) }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                
                <!-- 更新信息列 -->
                <el-table-column 
                  label="更新信息" 
                  width="180" 
                  align="center"
                  class-name="update-info-column"
                >
                  <template #default="scope">
                    <div class="info-cell">
                      <div class="info-user">
                        <i class="icon-user"></i>
                        <span class="user-name">{{ scope.row.update_by_name || '-' }}</span>
                      </div>
                      <div class="info-time">
                        <i class="icon-time-small"></i>
                        <span class="time-text">{{ formatTime(scope.row.update_time) }}</span>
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
                        content="查看接口文档" 
                        placement="top" 
                        effect="dark"
                        v-if="permission.has_read_permission && !isCanChoose"
                      >
                        <el-button 
                          type="success" 
                          class="action-btn view-btn"
                          @click.stop="ViewApi(scope.row)"
                          circle
                        >
                          <el-icon><View /></el-icon>
                        </el-button>
                      </el-tooltip>
                      
                      <el-tooltip 
                        content="编辑接口文档" 
                        placement="top" 
                        effect="dark"
                        v-if="permission.has_edit_permission && !isCanChoose"
                      >
                        <el-button 
                          type="warning" 
                          class="action-btn edit-btn"
                          @click.stop="editApi(scope.row)"
                          circle
                        >
                          <el-icon><EditPen /></el-icon>
                        </el-button>
                      </el-tooltip>
                      
                      <el-tooltip 
                        content="删除接口文档" 
                        placement="top" 
                        effect="dark"
                        v-if="permission.has_delete_permission && !isCanChoose"
                      >
                        <el-button 
                          type="danger" 
                          @click.stop="deleteApi(scope.row.id)" 
                          class="action-btn delete-btn"
                          circle
                        >
                          <el-icon><Delete /></el-icon>
                        </el-button>
                      </el-tooltip>
                      
                      <el-tooltip 
                        content="选择接口" 
                        placement="top" 
                        effect="dark"
                        v-if="isCanChoose"
                      >
                        <el-button 
                          type="primary" 
                          class="action-btn choose-btn"
                          @click.stop="chooseApiId(scope.row)"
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
                v-model:current-page="page_size_params.page"
                v-model:page-size="page_size_params.size"
                :page-sizes="[10, 20, 30, 50]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="api_list.count"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                class="elegant-pagination"
                :background="true"
                
              />
            </div>
          </el-card>
        
        </el-main>
      </el-container>
    </div>

    <!-- 导入接口对话框 -->
    <el-dialog v-model="apiExportVisible" title="导入接口文档" width="800" draggable class="elegant-dialog">
      <el-form :model="apiExportSet" label-position='top' :rules="exportRules" ref='exportRef'>
        <el-form-item label="导入类型" prop='exportType'>
          <el-select v-model="apiExportSet.exportType" class="select"
            size='large'
            popper-class='select-dropdown-rounded' placeholder="请选择类型">
            <el-option label="open-api-json" value="open-api-json"/>
          </el-select>
        </el-form-item>
        <el-form-item label="所属服务" prop='service'>
          <el-select v-model="apiExportSet.service" placeholder="请选择" clearable  class="select"
            size='large'
            popper-class='select-dropdown-rounded'>
            <el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="uri前缀">
          <el-input v-model="apiExportSet.uri" placeholder="请输入uri前缀" class="input" size='large'></el-input>
        </el-form-item>
        <v-ace-editor v-model:value='apiExportSet.value' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="()=>{apiExportVisible = false}" class="dialog-cancel-btn">取消</el-button>
          <el-button type="primary" @click="exportApi" class="dialog-confirm-btn">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Mock对话框 -->
    <el-drawer v-model="mockVisible" :with-header='false'  class="api-drawer" :show-close='false' direction='rtl' size='100%'>
      <el-card class="drawer-card elegant-shadow">
        <el-tabs v-model="active_mock_tab" class="drawer-tabs" @tab-click="handleClick">
          <el-tab-pane :label="mockTitle" name="mock" lazy='true'>
            <div class="drawer-form-container">
				<el-form :model="apiMockForm" label-position='right' class="drawer-tabs" :rules="mockRules" ref='mockRef' :disabled='readMockView'>
						<div class="form-section-card elegant-shadow">
						  <div class="form-section-header">
						    <h3 class="section-title">基本信息</h3>
						  </div>
						  <div class="mock-form-wrapper">
						    <el-row :gutter="20">
						      <el-col :span="12">
						        <el-form-item label="MockApi名称" prop='name'>
						          <el-input v-model="apiMockForm.name" placeholder="请输入MockApi名称" type='textarea' :rows="3" class="text" size='large'></el-input>
						        </el-form-item>
						      </el-col>
						      <el-col :span="12">
						        <el-form-item label="MockApi描述" prop='desc'>
						          <el-input v-model="apiMockForm.desc" placeholder="请输入MockApi描述" type='textarea' :rows="3" class="text" size='large'></el-input>
						        </el-form-item>
						      </el-col>
						    </el-row>
						  </div>
						</div>
				
						<div class="mock-tabs-wrapper form-section-card elegant-shadow">
						  <div class="form-section-header">
							<h3 class="section-title">请求触发条件</h3>
						  </div>
						  <div class='api_request_info'>
							<el-tabs v-model="mock_active_request_tab"  @tab-click="handleClick" class="drawer-sub-tabs">
							  <el-tab-pane label="请求头" name="headers" lazy='true'>
								<MockHeader :bind_case_data='[]' :tableData='apiMockForm.headers' :func_list='func_list' :height="250" :check_methods="check_methods"></MockHeader>
							  </el-tab-pane>
							  <el-tab-pane label="请求参数" name="params" lazy='true'>
								<MockParams :bind_case_data='[]' :tableData='apiMockForm.params' :func_list='func_list' :height='250' :check_methods='check_methods'></MockParams>
							  </el-tab-pane>
							  <el-tab-pane label="请求体" name="Body">
								<div class="body-type-wrapper">
								  <el-row class="body-type-header">
									<el-radio-group v-model="apiMockForm.body_type" fill="#6c6cff">
									  <el-radio-button :value="1" size="large">Json</el-radio-button>
									  <el-radio-button :value="2" size="large">Form</el-radio-button>
									</el-radio-group>
									<el-form-item v-if='apiMockForm.body_type === 1'  style="margin-bottom: 0px; margin-left: 20px;"  label-position="right">
										<el-tooltip content="Json根类型">
											<el-select v-model="apiMockForm.api_json_type" style='width: 100px;' class="select" size='large'
            popper-class='select-dropdown-rounded' >
												<el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
											</el-select>
										</el-tooltip>
									</el-form-item>
								  </el-row>
								  <MockJson :bind_case_data='[]' :tableData='apiMockForm.json' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 1'></MockJson>
								  <MockData :bind_case_data='[]' :tableData='apiMockForm.data' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 2'></MockData>
								</div>
							  </el-tab-pane>
							</el-tabs>
						  </div>
						</div>
						<div class="form-section-card elegant-shadow">
						  <div class="form-section-header">
						    <h3 class="section-title">Mock响应信息</h3>
						  </div>
						  <div class="response-type-wrapper">
							<el-row class="body-type-header" type="flex" align="middle" style="padding: 8px 0;">
							  <!-- 左侧 Radio 组 -->
							  <el-col :span="6">
							    <el-radio-group v-model="apiMockForm.response_type" fill="#6c6cff" size="large" style='margin-left: 20px'>
							      <el-radio-button :value="2">跟随 API 文档</el-radio-button>
							      <el-radio-button :value="1">自定义响应体</el-radio-button>	  
							    </el-radio-group>
							  </el-col>
							  
							  <!-- 右侧三个设置项 -->
							  <el-col :span="18">
							    <div style="display: flex; justify-content: flex-end; align-items: center; gap: 32px;">
							      <!-- JSON根类型 -->
							      <div style="display: flex; align-items: center;">
							        <span style="
							          font-size: 14px; 
							          font-weight: 500;
							          color: #303133; 
							          margin-right: 10px; 
							          white-space: nowrap;
							          letter-spacing: 0.2px;
							        ">JSON根类型</span>
							        <el-select 
							          v-model="apiMockForm.api_response_type" 
							          style="width: 110px;" 
							          class="select"
							          size='large'
							          popper-class='select-dropdown-rounded'
							          placeholder="选择类型"
							        >
							          <el-option v-for="value in json_root_type" :label="value" :value="value"></el-option>
							        </el-select>
							      </div>
							      
							      <!-- 响应状态码 -->
							      <div style="display: flex; align-items: center;">
							        <span style="
							          font-size: 14px; 
							          font-weight: 500;
							          color: #303133; 
							          margin-right: 10px; 
							          white-space: nowrap;
							          letter-spacing: 0.2px;
							        ">响应状态码</span>
							        <el-select
							          v-model="apiMockForm.status_code"
							          filterable
							          allow-create
							          default-first-option
							          :reserve-keyword="false"
							          placeholder="选择或输入"
							          class="select"
							          size='large'
							          popper-class='select-dropdown-rounded'
							          style="width: 160px;"
							          
							        >
							          <el-option
							            v-for="item in http_status"
							            :key="item"
							            :label="item"
							            :value="item"
							          />
							        </el-select>
							      </div>
							      
							      <!-- 响应延迟 -->
							      <div style="display: flex; align-items: center; margin-right: 20px">
							        <span style="
							          font-size: 14px; 
							          font-weight: 500;
							          color: #303133; 
							          margin-right: 10px; 
							          white-space: nowrap;
							          letter-spacing: 0.2px;
							        ">响应延迟(ms)</span>
							        <el-input-number 
							          v-model="apiMockForm.timeout" 
							          :min="0" 
							          :max="5000" 
							          :step="100"
							          class="input" 
							          style="width: 200px;" 
							          size="large"
							          controls-position="right"
							          placeholder="输入延迟时间"
							        />
							      </div>
							    </div>
							  </el-col>
							</el-row>
						    <div v-if='apiMockForm.response_type === 1'>
								<MockResponse :bind_case_data='[]' :tableData='apiMockForm.response' :func_list='func_list' :height='250' :check_method='check_methods'></MockResponse>
						    </div>
						    
						    <div v-if='apiMockForm.response_type === 2' class="follow-api-info">
						  	<el-alert 
						  	  type="info" 
						  	  show-icon 
						  	  :closable="false"
						  	  style="margin-top: 10px;"
						  	>
						  	  <template #title>
						  		<span>系统会根据 API 文档返回参数自动生成返回内容，当 API 文档变更时，返回结果也会实时变更，每次返回必定是不同的随机数据。</span>
						  	  </template>
						  	</el-alert>
						    </div>
						  </div>
						</div>
				</el-form>
			</div>
		  </el-tab-pane>
		</el-tabs>
	  </el-card>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="()=>{mockVisible = false}" class="dialog-cancel-btn">取消</el-button>
          <el-button type="primary" @click="saveMock" class="dialog-confirm-btn" v-if='!readMockView'>确定</el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="responseStatusVisible" title="新增响应返回体" width="300" append-to-body='append_to_body' :show-close='show_close' class="elegant-dialog">
      <el-select
        :disabled='disabled'
        v-model="response_status"
        filterable
        allow-create
        default-first-option
        :reserve-keyword="false"
        placeholder="请选择或输入响应状态码"
        class="select"
        size='large'
        popper-class='select-dropdown-rounded'
      >
        <el-option
          v-for="item in http_status"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="responseStatusVisible = false" class="dialog-cancel-btn">取消</el-button>
          <el-button @click="saveResponse" class="dialog-confirm-btn">确定</el-button>
        </div>
      </template>
    </el-dialog>
	
	<!-- 创建/编辑接口抽屉 -->
    <el-drawer 
      v-model="CreateApiVisible" 
      :with-header='false' 
      direction="rtl" 
      size="100%" 
      :show-close='true' 
      destroy-on-close 
      @close='()=>{this.isRunApi=false}'
      class="api-drawer"
    >      
      <el-card class="drawer-card elegant-shadow">
        <el-tabs v-model="active_api_tab" class="drawer-tabs" @tab-click="handleClick">
          <el-tab-pane :label="apiTitle" name="doc" lazy='true'>
            <div class="drawer-form-container">
              <el-form :model="apiForm" :disabled='readView'  :rules="saveRules" ref='saveRef'>
                <!-- 基本信息 -->
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">基本信息</h3>
                  </div>
                  <el-row :gutter="20" class="form-row">
                    <el-col :span="12">
                      <el-form-item  prop="name" class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-name"></i>
							  <span class="drawer-label-text">接口名称</span>
							</div>
						</template>
						<el-input v-model="apiForm.name"  placeholder="请输入接口名称" size='large' class='input' style='width:"calc(100vw)"'></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item  prop="module"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-module"></i>
							  <span class="drawer-label-text" style='width: 100px'>所属服务/模块</span>
							</div>
						</template>
                       
                        <el-cascader
                          collapse-tags 
                          v-model='apiForm.module' 
                          :options="service_module_list" 
                          :props="moduleProps" 
                          clearable 
                          size='large'
						  style='width: 100%'
                          class="drawer-select drawer-cascader"
                          placeholder="请选择所属模块"
                        />
                      </el-form-item>
                    </el-col>
                  </el-row>
                  
                  <el-row :gutter="20" class="form-row">
					  
					<el-col :span="12">
					  <el-form-item  prop="status"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-status"></i>
							  <span class="drawer-label-text">接口状态</span>
							</div>
						</template>
					    <el-radio-group v-model="apiForm.status" class="drawer-radio-group" size='large'>
					      <el-radio-button v-for='(value, label) in api_status' :value="value">{{ label }}</el-radio-button>
					    </el-radio-group>
					  </el-form-item>
					</el-col>
					
                    <el-col :span="12">
                      <el-form-item  prop="url"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-method"></i>
							  <span class="drawer-label-text" style='width: 100px'>请求方法/地址</span>
							</div>
						</template>
                       <el-input v-model="apiForm.url" placeholder="/user/login" size='large' class='input'>
                       	<template #prepend>
                       	    <el-select
							 v-model="apiForm.method"
								size='large'
								popper-class='select-dropdown-rounded'
								 placeholder="请选择请求方法"
								  style='width: 150px'>
                       	      <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
                       	    </el-select>    
                       	</template>
                       </el-input>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>
                
                <!-- 请求信息 -->
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">请求信息</h3>
                  </div>
                  <div class='api_request_info'>
                    <el-tabs v-model="active_request_tab"  class="drawer-sub-tabs" @tab-click="handleClick">
                      <el-tab-pane label="请求头" name="headers" lazy='true'>
                        <Header :bind_case_data='[]' :tableData='apiForm.headers' :func_list='func_list'></Header>
                      </el-tab-pane>
                      <el-tab-pane label="请求参数" name="params" lazy='true'>
                        <Params :bind_case_data='[]' :tableData='apiForm.params' :func_list='func_list'></Params>
                      </el-tab-pane>
                      <el-tab-pane label="请求体" name="body">
                        <div class="body-type-wrapper">
                          <el-row class="body-type-header">
                            <el-radio-group v-model="apiForm.body_type" class="drawer-radio-group" fill="#6c6cff">
                              <el-radio-button :value="1" size="large">Json</el-radio-button>
                              <el-radio-button :value="2" size="large">Form</el-radio-button>
                            </el-radio-group>
                            <el-form-item  v-if='apiForm.body_type === 1' style="margin-bottom: 0px; margin-left: 20px;">
							  <el-tooltip content='Json根类型'>
								  <el-select v-model="apiForm.api_json_type"  style='width: 100px;' class="select"
            size='large'
            popper-class='select-dropdown-rounded' >
								    <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
								  </el-select>
							  </el-tooltip>
                            </el-form-item>
                          </el-row>
                          <div class="body-content">
                            <Data :bind_case_data='[]' :tableData='apiForm.data' :func_list='func_list' v-if='apiForm.body_type === 2'></Data>
                            <Json :bind_case_data='[]' :tableData='apiForm.json' :func_list='func_list' v-if='apiForm.body_type === 1'></Json>
                          </div>
                        </div>
                      </el-tab-pane>
                    </el-tabs>
                  </div>
                </div>
                
                <!-- 响应信息 -->
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">响应信息</h3>
                  </div>
                  <div class='api_response_info'>
                    <el-tabs v-model="response_tab_active"  editable @edit="addResponseTab" class="drawer-sub-tabs response-tabs">
                      <el-tab-pane v-for="(item, index) in apiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
                        <Response :bind_case_data='[]' :tableData='item.response_data' :func_list='func_list'></Response>
                      </el-tab-pane>
                    </el-tabs>
                  </div>
                </div>
              </el-form>
            </div>
          </el-tab-pane>
          
          <!-- 接口测试标签页 -->
          <el-tab-pane label="接口测试" name="test" lazy='true' v-if='!isAdd && !readView'>
            <div class="drawer-form-container">
              <el-form :model="testApiForm" :disabled='readView' class='drawer-form' :rules="runRules" ref='runRef'>
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">测试配置
						<el-button type="primary" @click='testApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi' class="drawer-confirm-btn drawer-send-btn">发送</el-button>
					</h3>
                  </div>
                  <el-row :gutter="20" class="form-row">
                    <el-col :span="12">
                      <el-form-item  prop="name"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-name"></i>
							  <span class="drawer-label-text" style='width: 80px'>接口名称</span>
							</div>
						</template>
                        <el-input v-model="testApiForm.name"  size='large' class='input' placeholder="请输入接口名称"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item  prop="module"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-module"></i>
							  <span class="drawer-label-text"  style='width: 100px'>所属服务/模块</span>
							</div>
						</template>
                        <el-cascader 
                          collapse-tags 
						  size='large'
                          v-model='testApiForm.module' 
                          :options="service_module_list" 
                          :props="moduleProps" 
                          clearable 
						  style='width: 100%'
                          class="drawer-select drawer-cascader"
                          placeholder="请选择所属模块"
                        />
                      </el-form-item>
                    </el-col>
                   <!-- <el-col :span="8">
                      <el-form-item  prop="service" label-width="100px" class="drawer-form-item">
                        <div class="drawer-label-wrapper">
                          <i class="icon-service"></i>
                          <span class="drawer-label-text">所属服务</span>
                        </div>
                        <el-select v-model="testApiForm.service" clearable class="drawer-select" placeholder="请选择所属服务">
                          <el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
                        </el-select>
                      </el-form-item>
                    </el-col> -->
                  </el-row>
                  
                  <el-row :gutter="20" class="form-row">
                    <el-col :span="12">
                      <el-form-item  prop="host"  class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-url"></i>
							  <span class="drawer-label-text">请求域名</span>
							</div>
						</template>
                        <el-input v-model="testApiForm.host"  placeholder="请输入请求域名" size='large' class='input'></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item prop="method" class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-method"></i>
							  <span class="drawer-label-text" style='width: 100px'>请求方法/地址</span>
							</div>
						</template>
                       <el-input v-model="testApiForm.url" placeholder="/user/login" size='large' class='input'>
						   <template #prepend>
						       <el-select v-model="testApiForm.method" clearable  placeholder="请选择请求方法" 
								size='large'
								popper-class='select-dropdown-rounded'
								style='width: 150px'>
						         <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
						       </el-select>  
						   </template>
					   </el-input>
                       
                      </el-form-item>
                    </el-col>
                    <!-- <el-col :span="2">
                     
                    </el-col> -->
                  </el-row>
                </div>
                
                <!-- 请求信息 -->
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">请求信息</h3>
                  </div>
                  <div class='api_request_info'>
                    <el-tabs v-model="test_active_request_tab"  class="drawer-sub-tabs" @tab-click="handleClick">
                      <el-tab-pane label="请求头" name="headers" lazy='true'>
                        <Header :bind_case_data='[]' :tableData='testApiForm.headers' :func_list='func_list'></Header>
                      </el-tab-pane>
                      <el-tab-pane label="请求参数" name="params" lazy='true'>
                        <Params :bind_case_data='[]' :tableData='testApiForm.params' :func_list='func_list'></Params>
                      </el-tab-pane>
                      <el-tab-pane label="请求体" name="body">
                        <div class="body-type-wrapper">
                          <el-row class="body-type-header">
                            <el-radio-group v-model="testApiForm.body_type" class="drawer-radio-group" fill="#6c6cff">
                              <el-radio-button :value="1" size="large">Json</el-radio-button>
                              <el-radio-button :value="2" size="large">Form</el-radio-button>
                            </el-radio-group>
                            <el-form-item v-if='testApiForm.body_type === 1' style="margin-bottom: 0px; margin-left: 20px;">
							  <el-tooltip content='Json根类型'>
								  <el-select v-model="testApiForm.api_json_type" style='width: 100px;' class="drawer-select drawer-sub-select" size='large'>
								    <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
								  </el-select>
							  </el-tooltip>
                            </el-form-item>
                          </el-row>
                          <div class="body-content">
                            <Data :bind_case_data='[]' :tableData='testApiForm.data' :func_list='func_list' v-if='testApiForm.body_type === 2'></Data>
                            <Json :bind_case_data='[]' :tableData='testApiForm.json' :func_list='func_list' v-if='testApiForm.body_type === 1'></Json>
                          </div>
                        </div>
                      </el-tab-pane>
                      <el-tab-pane label="响应结果" name="Result" v-if='api_test_result' lazy='true'>
                        <BodyEdit :bind_case_data='[]' v-model='this.api_test_result'></BodyEdit>
                      </el-tab-pane>
                    </el-tabs>
                  </div>
                </div>
              </el-form>
            </div>
          </el-tab-pane>
          
          <!-- 高级Mock标签页 -->
          <el-tab-pane label="高级Mock" name="mock" v-if='!isAdd' lazy='true'>
            <div class="mock-management">
              <div class="mock-header">
                <el-button v-if='permission.has_add_permission && !readView' @click="addMockApi" type='primary' class="drawer-add-btn">新增Mock</el-button>
                <div class="mock-actions">
                  <el-tooltip content="快速测试"> 
                    <el-icon :size="size" :color="color" style="margin-right: 15px;" @click="mockTestChange" v-if="(permission.has_add_permission || permission.has_edit_permission) && !readView && api_mock_list.results.length !=0">
                      <Position />
                    </el-icon>
                  </el-tooltip>
                  <el-tooltip content="复制Mock地址">
                    <el-icon :size="size" :color="color" style="margin-right: 15px;" @click="copy">
                      <CopyDocument />
                    </el-icon>
                  </el-tooltip>
                  <el-link type="primary" :underline="false" class="mock-link">示例调用地址: {{ $api.base_url }}/api_mock/{{ apiForm.id }}{{ apiForm.url }}</el-link>
                </div>
              </div>
              
              <div class="table-wrapper" style="margin-top: 20px;">
                <el-table :max-height='500' :data="api_mock_list.results" class='elegant-table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
                  <el-table-column label="序号" width="70" type="index" align="center" class-name="index-column">
                    <template #default="scope">
                      <div class="index-cell">
                        {{ scope.$index + 1 }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="Mock名称" prop="name" min-width="200" align="center" class-name="name-column"/>
                  <el-table-column label="Mock描述" prop="desc" min-width="400" align="center" class-name="desc-column"/>
                  <el-table-column label="启用" prop="is_enable" width="80" align="center" class-name="enable-column">
                    <template #default="scope">
                      <el-switch v-model="scope.row.is_enable" @change='isEnableChange(scope.row)' :disabled="!permission.has_edit_permission || readView" class="enable-switch"/>
                    </template>
                  </el-table-column>
                  <el-table-column label="创建信息" width="180" align="center" class-name="create-info-column">
                    <template #default="scope">
                      <div class="info-cell">
                        <div class="info-user">
                          <i class="icon-user"></i>
                          <span class="user-name">{{ scope.row.create_by_name || '-' }}</span>
                        </div>
                        <div class="info-time">
                          <i class="icon-time-small"></i>
                          <span class="time-text">{{ formatTime(scope.row.create_time) }}</span>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="更新信息" width="180" align="center" class-name="update-info-column">
                    <template #default="scope">
                      <div class="info-cell">
                        <div class="info-user">
                          <i class="icon-user"></i>
                          <span class="user-name">{{ scope.row.update_by_name || '-' }}</span>
                        </div>
                        <div class="info-time">
                          <i class="icon-time-small"></i>
                          <span class="time-text">{{ formatTime(scope.row.update_time) }}</span>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" :width='calcMockWidth' label="操作" class-name="action-column">
                    <template #default="scope">
                      <div class="action-buttons">
                        <el-tooltip content="查看MockApi">
                          <el-button type="success" v-if="permission.has_read_permission" class="action-btn view-btn" @click="ViewMock(scope.row)" circle>
                            <el-icon><View /></el-icon>
                          </el-button>
                        </el-tooltip>
                        <el-tooltip content="编辑MockApi">
                          <el-button type='warning' v-if="permission.has_edit_permission && !readView" class="action-btn edit-btn" @click="editMock(scope.row)" circle>
                            <el-icon><EditPen /></el-icon>
                          </el-button>
                        </el-tooltip>
                        <el-tooltip content="删除MockApi">
                          <el-button type="danger" v-if="permission.has_delete_permission && !readView" @click="deleteMock(scope.row.id)" class="action-btn delete-btn" circle>
                            <el-icon><Delete /></el-icon>
                          </el-button>
                        </el-tooltip>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-tab-pane>
          
          <!-- Mock测试标签页 -->
          <el-tab-pane label="Mock测试" name="mock_test" lazy='true' v-if='mockTestVisible && !isAdd'>
            <div class="drawer-form-container">
              <el-form :model="mockTestForm" :disabled='readView' class='drawer-form'>
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">Mock测试配置</h3>
                  </div>
                  <el-row :gutter="20" class="form-row">
                    <el-col :span="12">
                      <el-form-item   class="drawer-form-item">
						<template #label>
							<div class="drawer-label-wrapper">
							  <i class="icon-method"></i>
							  <span class="drawer-label-text" style='width: 100px'>请求方法/地址</span>
							</div>
						</template>
						<el-input v-model="mockTestForm.url" placeholder="/user/login" disabled size='large' class='input'>
							<template #prepend>
								<el-select v-model="mockTestForm.method"  placeholder="请选择请求方法"  style='width: 120px' class="select"
            size='large'
            popper-class='select-dropdown-rounded' >
								  <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
								</el-select>
							</template>
						</el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label-width="0" class="drawer-form-item">
                        <el-button type="primary" size='large' @click='testMockApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi' class="drawer-confirm-btn drawer-send-btn">发送</el-button>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>
                
                <!-- 请求信息 -->
                <div class="form-section-card elegant-shadow">
                  <div class="form-section-header">
                    <h3 class="section-title">请求信息</h3>
                  </div>
                  <div class='api_request_info'>
                    <el-tabs v-model="mock_test_active_request_tab"  class="drawer-sub-tabs" @tab-click="handleClick">
                      <el-tab-pane label="请求头" name="headers" lazy='true'>
                        <Header :bind_case_data='[]' :tableData='mockTestForm.headers' :func_list='func_list'></Header>
                      </el-tab-pane>
                      <el-tab-pane label="请求参数" name="params" lazy='true'>
                        <Params :bind_case_data='[]' :tableData='mockTestForm.params' :func_list='func_list'></Params>
                      </el-tab-pane>
                      <el-tab-pane label="请求体" name="body">
                        <div class="body-type-wrapper">
                          <el-row class="body-type-header">
                            <el-radio-group v-model="mockTestForm.body_type" class="drawer-radio-group" fill="#6c6cff">
                              <el-radio-button :value="1" size="large">Json</el-radio-button>
                              <el-radio-button :value="2" size="large">Form</el-radio-button>
                            </el-radio-group>
                            <el-form-item    style='margin-bottom: 0px; margin-left: 20px;' v-if='mockTestForm.body_type === 1' >
								<el-tooltip content="Json根类型">
									<el-select v-model="apiMockForm.api_json_type" style='width: 100px;' class="select"
            size='large'
            popper-class='select-dropdown-rounded' >
									  <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
									</el-select>
								</el-tooltip>
                            </el-form-item>
                          </el-row>
                          <div class="body-content">
                            <Data :bind_case_data='[]' :tableData='mockTestForm.data' :func_list='func_list' v-if='mockTestForm.body_type === 2'></Data>
                            <Json :bind_case_data='[]' :tableData='mockTestForm.json' :func_list='func_list' v-if='mockTestForm.body_type === 1'></Json>
                          </div>
                        </div>
                      </el-tab-pane>
                      <el-tab-pane label="响应结果" name="Result" v-if='mock_api_test_result' lazy='true'>
                        <BodyEdit :bind_case_data='[]' v-model='this.mock_api_test_result'></BodyEdit>
                      </el-tab-pane>
                    </el-tabs>
                  </div>
                </div>
              </el-form>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-card>
      
      <template #footer>
        <div class="drawer-footer">
          <div class="footer-right">
			<el-button type="primary" @click="()=>{this.CreateApiVisible=false; this.isRunApi=false; this.getApis()}" class="drawer-cancel-btn">返回</el-button>
            <el-button v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi && !readView && active_api_tab ==="doc"' type="primary" @click='saveApi' class="drawer-confirm-btn">保存</el-button>
          </div>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script>
import api from '../api/index.js'
import {VAceEditor} from 'vue3-ace-editor';
import { VxeUI } from 'vxe-pc-ui';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  View, 
  Delete, 
  Edit, 
  Plus, 
  EditPen, 
  UploadFilled, 
  Pointer, 
  Position,
  CopyDocument,
  Refresh,
  Search,
  Setting,
  Expand,
  Fold
} from '@element-plus/icons-vue'
import Params from './Params.vue'
import MockParams from './MockParams.vue'
import Header from './Header.vue'
import MockHeader from './MockHeader.vue'
import Json from './Json.vue'
import MockJson from './MockJson.vue'
import Response from './Response.vue'
import MockResponse from './MockResponse.vue'
import MockData from './MockData.vue'
import Data from './Data.vue'
import BodyEdit from './BodyEdit.vue'

export default{
  name: 'ApiManagement',
  computed:{
    ...mapState(['pathPermission', 'projectInfo']),
    chooseApiVisible: {
      get(){
        return this.chooseApiVisible
      },
      set(value){
        this.$emit('update:chooseApiVisible', value)
      }
    },
    editOption(){
      return {
        enablesBasicAutocompletion: true,
        enableSnippets: true,
        enableLiveAutocompletion: true,
        tabSize: 4,
        fontSize: 18,
        useworker: true,
        ShowPrintMargin: false,
        enableMultiselect: true,
        showFoldwidgets: true,
        fadeFoldwidgets: true,
        wrap:true,
      }
    },
    calcMinWidth() {
      let visibleButtons = 0;
      if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 1;
      if (this.permission.has_edit_permission && !this.isCanChoose) visibleButtons += 1;
      if (this.permission.has_delete_permission && !this.isCanChoose) visibleButtons += 1;
      if (this.isCanChoose) visibleButtons += 1;
      return Math.max(10, visibleButtons * 60);
    },
    calcMockWidth() {
      let visibleButtons = 0;
      if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 1;
      if (this.permission.has_edit_permission && !this.readView) visibleButtons += 1;
      if (this.permission.has_delete_permission && !this.readView) visibleButtons += 1;
      return Math.max(10, visibleButtons * 60);
    }
  },
  emits: ['update:chooseApiVisible', 'setApiData'],
  props: {
    'isCanChoose': {
      type: Boolean,
      default: false,
    },
    'apiId':{
      type: Infinity,
    }
  },
  data() {
    return{
      api_status: {
        "已发布": 1,
        "设计中": 2,
        "待确定": 3,
        "开发": 4,
        "对接": 5,
        "测试": 6,
        "完成": 7,
        "异常": 8,
        "维护": 9,
        "废弃": 10,
      },
      env_id: '',
	  treeProps: {
	  	label: 'name',
	  	children: 'children'
	  },
      env_list: '',
	  active_mock_tab: 'mock',
      api_test_result: '',
	  filterServiceText: '',
      mock_api_test_result: '',
	  serviceModuleTree: [],
      func_list: [],
      active_request_collapse: 'request',
      mock_active_request_tab: 'Body',
	  mock_test_active_request_tab: 'body',
      json_root_type: ['object', 'array'],
      active_request_tab: 'body',
	  test_active_request_tab: 'body',
      active_api_tab: 'doc',
      readView: false,
      readMockView: false,
      isRunApi: false,
      responseStatusVisible: false,
      CreateApiVisible: false,
      mockTestVisible: false,
      apiTitle: '新增接口文档',
      exportRules: {
        exportType: [{
          required: true,
          message: '请选择导入类型',
          trigger: 'change',
        }],
        service: [{
          required: true,
          message: '请选择所属服务',
          trigger: 'change',
        }],
        value: [{
          required: true,
          message: '导入json数据不能为空',
          trigger: 'blur',
        }],
      },
      apiExportSet:{
        service: '',
        exportType: 'open-api-json',
        uri: '',
        value: '',
        module: ''
      },
      runRules: {
		name: [{
		  required: true,
		  message: '接口名称不能为空',
		  trigger: 'blur',
		}],
		module: [{
		  required: true,
		  message: '请选择所属服务/模块',
		  trigger: 'change',
		}],
		host: [{
		  required: true,
		  message: '请求域名不能为空',
		  trigger: 'blur',
		}],
        service: [{
          required: true,
          message: '请选择所属服务',
          trigger: 'change',
        }],
        method: [{
          required: true,
          message: '请选择请求方法',
          trigger: 'change',
        }],
        url: [{
          required: true,
          message: '请求地址不能为空',
          trigger: 'blur',
        }],
      },
      saveRules: {
        name: [{
          required: true,
          message: '接口名称不能为空',
          trigger: 'blur',
        }],
		status: [{
		  required: true,
		  message: '请选择接口状态',
		  trigger: 'blur',
		}],
        module: [{
          required: true,
          message: '请选择所属模块',
          trigger: 'change',
        }],
        service: [{
          required: true,
          message: '请选择所属服务',
          trigger: 'change',
        }],
        method: [{
          required: true,
          message: '请选择请求方法',
          trigger: 'change',
        }],
        url: [{
          required: true,
          message: '请求地址不能为空',
          trigger: 'blur',
        }],
      },
      moduleProps:{
        emitPath: false,
        value: 'id',
        label: 'name',
        checkStrictly: true,
      },
      apiExportVisible: false,
      mockVisible: false,
      props: {
        multiple: true,
        emitPath: false,
        value: 'id',
        label: 'name',
      },
      methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE',
        'HEAD',
        'OPTIONS',
        'PATCH'
      ],
      response_status: '',
      tmpApiForm: {},
      apiForm:{
        id: '',
        module: '',
        status: 1,
        name: '',
        url: '',
        method: '',
        service: '',
        host: '',
        headers: [],
        api_json_type: 'object',
        api_response_type: 'object',
        json: [],
        json_tree: [],
        data: [],
        body_type: 1,
        params: [],
        response: [{
          'response_status': 200,
          'response_data': [],
        },]
      },
      testApiForm:{
        id: '',
        module: '',
        name: '',
        url: '',
        method: '',
        service: '',
        host: '',
        headers: [],
        api_json_type: 'object',
        api_response_type: 'object',
        json: [],
        json_tree: [],
        data: [],
        body_type: 1,
        params: [],
        response: [{
          'response_status': 200,
          'response_data': [],
        },]
      },
      mockTestForm:{
        url: '',
        method: '',
        headers: [],
        api_json_type: 'object',
        body_type: 1,
        json: [],
        json_tree: [],
        data: [],
        params: [],
      },
      tmpApiMockForm: {},
      apiMockForm:{
        id: '',
        name: '',
        headers: [],
        api_json_type: 'object',
        status_code: 200,
        timeout: 0,
        body_type: 1,
        response_type: 2,
        body_type_name: '',
        response_type_name: '',
        json: [],
        json_tree: [],
        data: [],
        body: '',
        params: [],
        response:[],
        api_response_type: 'object',
      },
      mockRules: {
        name: [{
          required: true,
          message: 'Mock API 名称不能为空',
          trigger: 'blur',
        }],
        desc: [{
          required: true,
          message: 'Mock API 描述不能为空',
          trigger: 'blur',
        }],
      },
      http_status: [200, 403, 404, 410, 422, 500, 502, 503, 504],
      permission: {},
      apiSearch:{
        name: '',
        service: '',
        status: '',
        method: '',
        url: '',
        project: '',
        module_list: [],
        create_by: [],
        update_by: [],
        is_autoed: '',
      },
      user_list: [],
      page_size_params: {
        page: 1,
        size: 10,
      },
      count: 1,
      title: '新增模块',
      mockTitle: '',
      isAdd: true,
      isMockAdd: true,
      editDialogVisible: false,
      api_list: [],
      api_mock_list: [],
      service_list: [],
      ViewVisible: false,
      plant_module_list: [],
      service_module_list: [],
      // 模块编辑相关
      module_node: {},
      moduleRules: {
        name: [{
          required: true,
          message: '模块名称不能为空',
          trigger: 'blur',
        }],
      },
      moduleSave:{
        project: '',
        name: '',
        service: '',
        parent: 0,
      },
      editModuleVisible: false,
      selectNode: 0,
      moduleView: false,
      moduleTitle: '',
      selectServiceNode: 0,
      role_names: [],
      size: '20px',
      color: '#409EFF',
      check_methods: [],
      response_tab_active: 0,
      disabled: false,
      show_close: true,
      append_to_body: true
    }
  },
  components: {
    VAceEditor,
    Json,
    MockJson,
    Header,
    MockHeader,
    Response,
    MockResponse,
    Params,
    MockParams,
    BodyEdit,
    MockData,
    Data,
    Refresh,
    Search,
    CopyDocument,
    Setting,
    Expand,
    Fold
  },
  watch: {
    filterServiceText(val) {
      if (this.$refs.treeRef) {
        this.$refs.treeRef.filter(val)
      }
    }
  },
  methods:{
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
    
    headerRowStyle() {
      return {
        'font-weight': '600',
        'color': '#1a1a1a',
        'background-color': '#f8fafc',
        'border-bottom': '1px solid #e2e8f0',
        'height': '56px'
      }
    },
    
    // 模块操作相关方法
    controlCommand(command){
      this.module_node = command
      if(command.action === 'add'){
        this.editModuleVisible = true
        this.moduleTitle = '新增模块'
        this.moduleView = false
        this.moduleSave = {
          project: this.projectInfo.id,
          name: '',
          service: '',
          parent: 0,
        }
      }else if(command.action === 'edit'){
        this.moduleSave = {...this.module_node.node.data}
        this.editModuleVisible = true
        this.moduleTitle = '编辑模块'
        this.moduleView = false
      }else if(command.action === 'delete'){
        this.deleteModule(this.module_node.node.data.id)
      }
    },
    
    save(){
      if (this.module_node.action === 'add'){
        this.createModule()
      }else if(this.module_node.action === 'edit'){
        this.updateModule()
      }
    },
    
    async createModule(){
      this.$refs['moduleRef'].validate(async (valid, fields)=>{
        if (valid){
          if (this.module_node.node.data.id < 0){
            // 根节点，创建新的服务
            this.moduleSave.service = -this.module_node.node.data.id
            this.moduleSave.parent = null
          }else{
            // 子模块
            this.moduleSave.service = this.module_node.node.data.service_id
            this.moduleSave.parent = this.module_node.node.data.id
          }
          this.moduleSave.project = this.projectInfo.id
          const response = await this.$api.createServiceModule(this.moduleSave)
          if(response.status === 201){
            this.editModuleVisible = false
            this.getAllServiceModule()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    
    async updateModule(){
      this.$refs['moduleRef'].validate(async (valid, fields)=>{
        if (valid){
          this.moduleSave.project = this.module_node.node.data.project_id
          this.moduleSave.service = this.module_node.node.data.service_id
          const response = await this.$api.updateServiceModule(this.moduleSave.id, this.moduleSave)
          if(response.status === 200){
            this.editModuleVisible = false
            this.getAllServiceModule()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    
    async deleteModule(id){
      ElMessageBox.confirm(
        '确定删除此模块？删除后数据将无法恢复。',
        '确认删除',
        {
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          type: 'warning',
          confirmButtonClass: 'el-button--danger',
          customClass: 'confirm-dialog'
        }
      ).then(async() => {
        const response = await this.$api.deleteServiceModule(id)
        if (response.status === 204){
          this.getAllServiceModule()
          ElMessage({
            type: 'success',
            message: '删除成功',
          })
        }
      }).catch(() => {})
    },
    
	async getAllServiceModule(){
		try {
			const response = await this.$api.getAllServiceModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.serviceModuleTree = response.data.results
			}
		} catch (error) {
			console.error('获取服务模块树失败:', error)
		}
	},
	
	filterServiceNode(value, data) {
	  if (!value) return true
	  return data?.name?.includes(value) || false
	},
	
	expandServiceAllNodes() {
		if (this.$refs.treeRef) {
			const allNodes = this.$refs.treeRef.store._getAllNodes();
			allNodes.forEach(node => {
				node.expanded = true;
			});
		}
	},
	collapseServiceAllNodes() {
		if (this.$refs.treeRef) {
			const allNodes = this.$refs.treeRef.store._getAllNodes();
			allNodes.forEach(node => {
				node.expanded = false;
			});
		}
	},
	
	getNodeIcon(data) {
		// 根据节点类型返回不同的图标
		if (data.id < 0) {
			return 'icon-folder-tree icon-folder-tree-root'
		}
		return 'icon-folder-tree'
	},
	
    handleRowClick(row, column, event) {
      const rows = document.querySelectorAll('.elegant-table .el-table__row')
      rows.forEach(r => r.classList.remove('active-row'))
      event.currentTarget.classList.add('active-row')
    },
    
    copy() {
      if (VxeUI.clipboard.copy(this.$api.base_url + '/api_mock/' + this.apiForm.id + this.apiForm.url)) {
        ElMessage({type: 'success', message: '复制成功'})
      }
    },
    copyUrl(data) {
      if (VxeUI.clipboard.copy(data)) {
        ElMessage({type: 'success', message: '复制成功'})
      }
    },
    jumpCase(case_id){
      this.$router.push({path: '/test/caseEdit', query: {id: case_id}})
    },
    ...mapActions(['getRolePermission']),
    handleCurrentChange(page){
      this.page_size_params.page = page
      this.getApis()
    },
    mockTestChange(){
      if(!this.mockTestVisible){
        this.active_api_tab = 'mock_test'
        this.mockTestForm.method = this.apiForm.method
        this.mockTestForm.url = this.$api.base_url + '/api_mock/' + this.apiForm.id + this.apiForm.url
      }else{
        this.active_api_tab = 'mock'
      }
      this.mockTestVisible = !this.mockTestVisible
    },
    async isEnableChange(data){
      const response = await this.$api.updateMock(data.id, data)
      if (response.status === 200){
        this.mockVisible = false
        this.getMocks()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    remove_vxe_table_info(){
      this.testApiForm.json_tree = JSON.parse(JSON.stringify(this.testApiForm.json))
      for (let index = this.testApiForm.json.length - 1; index >= 0; index--) {
        if(this.testApiForm.json_tree[index].parentId !== null){
          this.testApiForm.json_tree.splice(index, 1)
        }
      }
      this.delExtraInfo(this.testApiForm.json_tree)
    },
    remove_vxe_table_mock_test_info(){
      this.mockTestForm.json_tree = JSON.parse(JSON.stringify(this.mockTestForm.json))
      for (let index = this.mockTestForm.json.length - 1; index >= 0; index--) {
        if(this.mockTestForm.json_tree[index].parentId !== null){
          this.mockTestForm.json_tree.splice(index, 1)
        }
      }
      this.delExtraInfo(this.mockTestForm.json_tree)
    },
    remove_vxe_table_mock_info(){
      this.apiMockForm.json_tree = JSON.parse(JSON.stringify(this.apiMockForm.json))
      this.apiMockForm.response_tree = JSON.parse(JSON.stringify(this.apiMockForm.response))
      for (let index = this.apiMockForm.json.length - 1; index >= 0; index--) {
        if(this.apiMockForm.json_tree[index].parentId !== null){
          this.apiMockForm.json_tree.splice(index, 1)
        }
      }
      this.delExtraInfo(this.apiMockForm.json_tree)
      for (let index = this.apiMockForm.response.length - 1; index >= 0; index--) {
        if(this.apiMockForm.response_tree[index].parentId !== null){
          this.apiMockForm.response_tree.splice(index, 1)
        }
      }
      this.delExtraInfo(this.apiMockForm.response_tree)
    },
    delExtraInfo(data){
      for (let index = 0; index < data.length; index++) {
        delete data[index]._X_ROW_CHILD
        delete data[index]._X_ROW_KEY
        if (data[index].hasOwnProperty('children')) {
          this.delExtraInfo(data[index].children);
        }else{
          delete data[index].children
        }
      }
    },
    saveResponse(){
      this.apiForm.response.push({
        'response_status': this.response_status,
        'response_data': [],
      },)
      this.responseStatusVisible = false
    },
    async createApi(){
      if(this.apiForm.module < 0){
        ElMessage({message: "所属模块不能选择根节点", type: 'error'})
        return 
      }
      const response = await this.$api.createApi(this.apiForm)
      if (response.status === 201){
        this.CreateApiVisible = false
        this.getApis()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    async createMock(){
      this.$refs['mockRef'].validate(async (valid, fields)=>{
        if(valid){
          this.apiMockForm.api =  this.apiForm.id
          const response = await this.$api.createMock(this.apiMockForm)
          if (response.status === 201){
            this.mockVisible = false
            this.getMocks()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    async updateApi(){
      if(this.apiForm.module < 0){
        ElMessage({message: "所属模块不能选择根节点", type: 'error'})
        return 
      }
      const response = await this.$api.updateApi(this.apiForm.id, this.apiForm)
      if (response.status === 200){
        this.CreateApiVisible = false
        this.getApis()
        ElMessage({message: "保存成功", type: 'success'})
      }
    },
    async updateMock(){
      this.$refs['mockRef'].validate(async (valid, fields)=>{
        if(valid){
          const response = await this.$api.updateMock(this.apiMockForm.id, this.apiMockForm)
          if (response.status === 200){
            this.mockVisible = false
            this.getMocks()
            ElMessage({message: "保存成功", type: 'success'})
          }
        }
      })
    },
    testApi(){
      this.$refs['runRef'].validate(async (valid, fields)=>{
        if(valid){
          if (!this.testApiForm.host){
            ElMessage({message: "请输入请求域名", type: 'warning'})
          }else{
            this.remove_vxe_table_info()
            const response = await this.$api.api_run(this.testApiForm)
            if(response.status === 200){
              this.api_test_result = response.data.result
              ElMessage({message: "执行完成", type: 'success'})
            }  
          }
        }
      })
    },
    async testMockApi(){
      this.remove_vxe_table_mock_test_info()
      const response = await this.$api.mock_api_run(this.mockTestForm)
      if(response.status === 200){
        this.mock_api_test_result = response.data.result
        ElMessage({message: "执行完成", type: 'success'})
      }  
    },
    async saveApi(){
      this.$refs['saveRef'].validate(async (valid, fields)=>{
        if(valid){
          for (const index in this.apiForm.json){
            delete this.apiForm.json[index].children
            delete this.apiForm.json[index]._X_ROW_CHILD
            delete this.apiForm.json[index]._X_ROW_KEY
          }
          for (const index in this.apiForm.data){
            delete this.apiForm.data[index].children
            delete this.apiForm.data[index]._X_ROW_CHILD
            delete this.apiForm.data[index]._X_ROW_KEY
          }
          for (const index in this.apiForm.headers){
            delete this.apiForm.headers[index].children
            delete this.apiForm.headers[index]._X_ROW_CHILD
            delete this.apiForm.headers[index]._X_ROW_KEY
          }
          for (const index in this.apiForm.params){
            delete this.apiForm.params[index].children
            delete this.apiForm.params[index]._X_ROW_CHILD
            delete this.apiForm.params[index]._X_ROW_KEY
          }
          for (const key in this.apiForm.response) {
            for (const index in this.apiForm.response[key].response_data){
              delete this.apiForm.response[key].response_data[index].children
              delete this.apiForm.response[key].response_data[index]._X_ROW_CHILD
              delete this.apiForm.response[key].response_data[index]._X_ROW_KEY
            }
          }
          if(this.apiForm.id){
            this.updateApi()
          }else{
            this.createApi()
          }
        }
      })
    },
    saveMock(){
      this.remove_vxe_table_mock_info()
      for (const index in this.apiMockForm.json){
        delete this.apiMockForm.json[index].children
        delete this.apiMockForm.json[index]._X_ROW_CHILD
        delete this.apiMockForm.json[index]._X_ROW_KEY
      }
      for (const index in this.apiMockForm.data){
        delete this.apiMockForm.data[index].children
        delete this.apiMockForm.data[index]._X_ROW_CHILD
        delete this.apiMockForm.data[index]._X_ROW_KEY
      }
      for (const index in this.apiMockForm.headers){
        delete this.apiMockForm.headers[index].children
        delete this.apiMockForm.headers[index]._X_ROW_CHILD
        delete this.apiMockForm.headers[index]._X_ROW_KEY
      }
      for (const index in this.apiMockForm.params){
        delete this.apiMockForm.params[index].children
        delete this.apiMockForm.params[index]._X_ROW_CHILD
        delete this.apiMockForm.params[index]._X_ROW_KEY
      }
      for (const key in this.apiMockForm.response) {
        for (const index in this.apiMockForm.response[key].response_data){
          delete this.apiMockForm.response[key].response_data[index].children
          delete this.apiMockForm.response[key].response_data[index]._X_ROW_CHILD
          delete this.apiMockForm.response[key].response_data[index]._X_ROW_KEY
        }
      }
      if(this.apiMockForm.id){
        this.updateMock()
      }else{
        this.createMock()
      }
    },
    handleSizeChange(size){
      this.page_size_params.size = size
      this.page_size_params.page = 1
      this.getApis()
    },
    exportApi(){
      this.import_api()
    },
    search(){
      this.page_size_params.page = 1
      this.getApis()
    },
    reset(){
      for(let key in this.apiSearch){
        if(key === 'module_list'){
          continue
        }else{
          this.apiSearch[key] = ''
        }
      }
    },
    addResponseTab(index, action){
      if (action==='remove'){
        this.apiForm.response.splice(index, 1)
      }else{
        this.responseStatusVisible = true
        
      }
    },
    chooseApiId(apiData){
      this.$emit('update:chooseApiVisible', false)
      this.$emit('setApiData', apiData)
    },
    editApi(row_data){
      this.apiTitle = '编辑接口文档'
      this.isAdd = false
      this.readView = false
      this.apiForm = {...row_data}
      this.testApiForm = {...row_data}
      this.CreateApiVisible = true
      this.getMocks()
    },
    editMock(row_data){
      this.mockTitle = '编辑MockApi'
      this.isMockAdd = false
      this.readMockView = false
      this.apiMockForm = {...row_data}
      this.mockVisible = true
    },
    runApi(row_data){
      this.apiTitle = '接口测试'
      this.isRunApi = true
      this.readView = false
      this.apiForm = {...row_data}
      this.getEnvs()
      this.CreateApiVisible = true
    },
    ViewApi(row_data){
      this.apiTitle = '查看接口文档'
      this.isAdd = false
      this.readView = true
      this.apiForm = {...row_data}
      this.CreateApiVisible = true
      this.getMocks()
    },
    ViewMock(row_data){
      this.mockTitle = '查看MockApi'
      this.isMockAdd = false
      this.readMockView = true
      this.apiMockForm = {...row_data}
      this.mockVisible = true
    },
    addApi(){
      this.apiTitle = '新增接口文档'
      this.active_api_tab = 'doc'
      this.isAdd = true
      this.readView = false
      this.CreateApiVisible = true
      this.apiForm = {...this.tmpApiForm}
      if (this.$refs.runRef) {
        this.$refs.runRef.resetFields();
      }
    },
    addMockApi(){
      this.mockTitle = '新增MockApi'
      this.isMockAdd = true
      this.readView = false
      this.mockVisible = true
      this.apiMockForm = {...this.tmpApiMockForm}
      if (this.$refs.runRef) {
        this.$refs.runRef.resetFields();
      }
    },
    async import_api(){
      this.$refs['exportRef'].validate(async (valid, fields)=>{
        if(valid){
          this.apiExportSet.project = this.projectInfo.id
          const response = await this.$api.import_api(this.apiExportSet)
          if(response.status === 200){
            this.getApis()
            this.apiExportVisible = false
            ElMessage({
              type: 'success',
              message: '导入成功',
            })
          }
        }
      })
    },
    async deleteApi(id){
      ElMessageBox.confirm(
          '确定删除此接口文档？删除后数据将无法恢复。',
          '确认删除',
          {
            confirmButtonText: '确认删除',
            cancelButtonText: '取消',
            type: 'warning',
            confirmButtonClass: 'el-button--danger',
            customClass: 'confirm-dialog'
          }
        ).then(async() => {
          const response = await this.$api.deleteApi(id)
          if (response.status === 204){
            this.getApis()
            ElMessage({
              type: 'success',
              message: '删除成功',
            })
          }
          
          }).catch(() => {})
    },
    async deleteMock(id){
      ElMessageBox.confirm(
          '确定删除此Mock接口？删除后数据将无法恢复。',
          '确认删除',
          {
            confirmButtonText: '确认删除',
            cancelButtonText: '取消',
            type: 'warning',
            confirmButtonClass: 'el-button--danger',
            customClass: 'confirm-dialog'
          }
        ).then(async() => {
          const response = await this.$api.deleteMock(id)
          if (response.status === 204){
            this.getMocks()
            ElMessage({
              type: 'success',
              message: '删除成功',
            })
          }
          
          }).catch(() => {})
    },
    async getServices(){
      const response = await this.$api.getServices({project: this.projectInfo.id})
      if (response.status === 200){
        this.service_list = {...response.data}
      }
    },
    async getPlantModule(){
      const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
      if (response.status === 200){
        this.plant_module_list = response.data.results
      }
    },
    async getServiceModule(){
      const response = await this.$api.getAllServiceModule({project: this.projectInfo.id})
      if (response.status === 200){
        this.service_module_list = response.data.results
      }
    },
    async getApis(){
      this.apiSearch.project = this.projectInfo.id
      const data = Object.assign(this.apiSearch, this.page_size_params)
      this.apiSearch.module = this.apiSearch.module_list.join(',')
      const response = await this.$api.getApis(data)
      if (response.status === 200){
        this.api_list = {...response.data}
      }
    },
    async getApi(id){
      const response = await this.$api.getApi(id)
      if (response.status === 200){
        return {...response.data.result}
      }
    },
   async handleAutoView() {
      if (this.$route.query.autoView === 'true') {
        // 确保DOM已更新
        
        // 等待异步获取数据
        const row = await this.getApi(this.$route.query.apiId)
        
        // 调用查看方法
        this.ViewApi(row)
        
        // 清除查询参数
        this.$router.replace({
          path: this.$route.path,
          query: {}
        })
      }
    },
    async getMocks(){
      const response = await this.$api.getMocks({api: this.apiForm.id})
      if (response.status === 200){
        this.api_mock_list = {...response.data}
      }
    },
    async getEnvs(){
      const response = await this.$api.getEnvs({project: this.projectInfo.id})
      if (response.status === 200){
        this.env_list = {...response.data}
      }
    },
    async getCheck(){
      const response = await this.$api.getCheck()
      if (response.status === 200){
        this.check_methods = response.data.results
      }
    },
    async getfuncs(){
      const response = await this.$api.getFuncs({project: this.projectInfo.id})
      if (response.status === 200){
        this.func_list = [...response.data.results]
      }
    },
    moduleServiceSelect(node, data, $event){
      localStorage.setItem('api_node', JSON.stringify(node))
      this.apiSearch.module_list = this.getAllIds(node)
      this.getApis(false)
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
    }
  },
  created() {
    this.getAllServiceModule()
	this.user_list = JSON.parse(localStorage.getItem('user_list')) || []
	const node = JSON.parse(localStorage.getItem('api_node'))
	if (node) {
	  this.$nextTick(() => {
	    if (this.$refs.treeRef) {
	      this.$refs.treeRef.setCurrentKey(node.id)
	    }
	  })
	  this.apiSearch.module_list = this.getAllIds(node)
	}
    this.getApis()
    this.user_list =  JSON.parse(localStorage.getItem('user_list'))
    this.tmpApiForm = {...this.apiForm}
    this.tmpApiMockForm = {...this.apiMockForm}
    this.getCheck()
    this.getfuncs()
    if (!this.isCanChoose){
      this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
        this.permission = {...res.result}
      })
    }
    this.getServiceModule()
    this.getServices()
    this.getEnvs()
    this.handleAutoView()
  }
}
</script>

<style scoped>
.api-management-container {
  width: 100%;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 20px 15px 15px 15px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: calc(100vh - 75px);
  height: calc(100vh - 75px);
  max-height: calc(100vh - 75px);
  overflow: hidden;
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

.filter-form-wrapper {
  padding: 30px 24px 0px 24px;
}

/* 内联表单样式 */
.inline-form {
  margin-bottom: 0;
}

.inline-form-item {
  margin-bottom: 20px;
    display: flex;
    flex-direction: row;
    align-items: center;
    height: 40px;
  }
  
.inline-form-item :deep(.el-form-item__content) {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    flex-wrap: nowrap !important;
    margin-left: 0 !important;
    width: 100%;
}

.inline-label-wrapper {
  display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
    color: #475569;
    min-width: 100px;
    
    flex-shrink: 0;
    white-space: nowrap;
}

.inline-label-text {
  white-space: nowrap;
}

/* 图标样式 */
.icon-service,
.icon-module,
.icon-name,
.icon-url,
.icon-method,
.icon-case,
.icon-status,
.icon-creator,
.icon-updater {
  width: 16px;
  height: 16px;
  display: inline-block;
  background-size: contain;
  background-repeat: no-repeat;
  flex-shrink: 0;
}

.icon-service {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M4 6h16v2H4zm0 4h16v2H4zm0 4h10v2H4z'/%3E%3C/svg%3E");
}

.icon-module {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z'/%3E%3C/svg%3E");
}

.icon-name {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z'/%3E%3C/svg%3E");
}

.icon-url {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H5V8h14v10z'/%3E%3C/svg%3E");
}

.icon-method {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5 5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 3h-4v3H7l5 5 5-5h-3v-3z'/%3E%3C/svg%3E");
}

.icon-case {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'/%3E%3C/svg%3E");
}

.icon-status {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8z'/%3E%3C/svg%3E");
}

.icon-creator {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
}

.icon-updater {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E");
}

/* 内联输入框样式 */
.input-inline >>> .el-input__inner,
.select-inline >>> .el-input__inner,
.cascader-inline >>> .el-input__inner {
 /* border-radius: 10px;
  border: 1px solid #e2e8f0; */
  /* background: #f8fafc; */
  padding: 0 15px;
  box-shadow: none;
  transition: all 0.3s ease;
  flex: 1; /* 占据剩余空间 */
  margin-left: 0px; /* 标签和输入框之间的间距 */
  
}

.input-inline >>> .el-input__inner:hover,
.select-inline >>> .el-input__inner:hover,
.cascader-inline >>> .el-input__inner:hover {
  border-color: #cbd5e1;
  background: white;
}

.input-inline >>> .el-input__inner:focus,
.select-inline >>> .el-input__inner:focus,
.cascader-inline >>> .el-input__inner:focus {
  border-color: #3b82f6;
  /* box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); */
}

/* 确保el-select也正确显示 */
.select-inline,
.cascader-inline {
  flex: 1;
  margin-left: 12px;
}

/* 内容卡片 */
.content-card {
  flex: 1;
  background: white;
  margin-top: 15px;
  border: none;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 300px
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

.content-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.add-btn,
.import-btn {
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.import-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
}

.import-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.add-btn .el-icon,
.import-btn .el-icon {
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

.custom-tree >>> .el-tree-node.is-current > .el-tree-node__content::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  boder: 0px;
  background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 0 2px 2px 0;
}

.custom-tree >>> .el-tree {
  background: transparent;
}

.custom-tree >>> .el-tree-node__content {
  height: 40px;
  border-radius: 8px;
  margin-bottom: 4px;
  transition: all 0.3s ease;
}

.custom-tree >>> .el-tree-node__content:hover {
  background: #f1f8ff;
}

.custom-tree >>> .el-tree-node.is-current > .el-tree-node__content {
  background: #ebf5ff;
  position: relative;
}


.custom-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 8px;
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

.index-cell {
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

/* 标签样式 */
.status-tag,
.method-tag {
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 12px;
  border: none;
}

/* URL单元格样式 - 修改为两行显示 */
.url-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 0;
}

.copy-action-row {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.copy-link {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #3b82f6;
  cursor: pointer;
  transition: all 0.3s ease;
}

.copy-link:hover {
  color: #1d4ed8;
}

.copy-icon {
  cursor: pointer;
  transition: all 0.3s ease;
}

.copy-link:hover .copy-icon {
  transform: scale(1.1);
}

.url-text-row {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  word-break: break-all;
}

.url-text {
  font-size: 12px;
  color: #64748b;
  text-align: center;
  line-height: 1.4;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 信息单元格样式 */
.info-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 0;
}

.info-user,
.info-time {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  justify-content: center;
}

.icon-user {
  width: 12px;
  height: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  flex-shrink: 0;
}

.icon-time-small {
  width: 12px;
  height: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  flex-shrink: 0;
}

.user-name,
.time-text {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 关联用例样式 */
.case-count {
  cursor: pointer;
}

.case-empty {
  color: #94a3b8;
  font-size: 14px;
}

.case-popover {
  max-height: 300px;
  overflow-y: auto;
}

.case-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 1px solid #f1f5f9;
}

.case-item:last-child {
  border-bottom: none;
}

.case-item:hover {
  background-color: #f8fafc;
  padding-left: 8px;
}

.case-index {
  font-weight: 600;
  color: #64748b;
  margin-right: 8px;
  min-width: 20px;
}

.case-name {
  color: #334155;
  font-size: 13px;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
}

.dialog-select >>> .el-input__inner,
.dialog-input >>> .el-input__inner,
.dialog-textarea >>> .el-textarea__inner {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  padding: 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.dialog-select >>> .el-input__inner:hover,
.dialog-input >>> .el-input__inner:hover,
.dialog-textarea >>> .el-textarea__inner:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dialog-select >>> .el-input__inner:focus,
.dialog-input >>> .el-input__inner:focus,
.dialog-textarea >>> .el-textarea__inner:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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

/* Mock对话框特殊样式 */
.mock-form-wrapper {
  padding: 0;
}

.mock-tabs-wrapper {
  margin-top: 10px;
}

.body-type-wrapper {
  padding: 10px 0;
}

.response-type-wrapper {
  padding: 10px 0;
}

.response-header {
  margin-bottom: 15px;
}

.response-settings {
  margin-bottom: 15px;
}

.follow-api-info {
  margin-top: 15px;
}

/* ============================================
   抽屉样式优化 - 与列表样式保持一致
   ============================================ */
.api-drawer >>> .el-drawer {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.api-drawer >>> .el-drawer__body {
  padding: 20px !important;
  overflow: hidden !important;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.drawer-card {
  flex: 1;
  background: white;
  border: none;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.drawer-tabs >>> .el-tabs__header {
  margin: 0;
  padding: 0px 24px 0;
  background: white;
  border-bottom: 1px solid #f1f5f9;
}

.drawer-tabs >>> .el-tabs__nav-wrap::after {
  background-color: #f1f5f9;
}

.drawer-tabs >>> .el-tabs__item {
  font-size: 16px;
  font-weight: 600;
  color: #64748b;
  padding: 0 24px;
  height: 48px;
  line-height: 48px;
  transition: all 0.3s ease;
}

.drawer-tabs >>> .el-tabs__item:hover {
  color: #3b82f6;
}

.drawer-tabs >>> .el-tabs__item.is-active {
  color: #1a1a1a;
  position: relative;
}

.drawer-tabs >>> .el-tabs__item.is-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 2px 2px 0 0;
}

.drawer-tabs >>> .el-tabs__content {
  flex: 1;
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.drawer-form-container {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  min-height: 0;
}

.drawer-form {
  width: 100%;
}

/* 表单卡片样式 */
.form-section-card {
  background: white;
  border-radius: 12px;
  margin-bottom: 24px;
  padding: 20px;
  border: 1px solid #e2e8f0;
}

.form-section-header {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  position: relative;
  padding-left: 16px;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 2px;
}

.form-row {
  margin-bottom: 16px;
}

.form-row:last-child {
  margin-bottom: 0;
}

/* 抽屉表单项目样式 */
.drawer-form-item {
  margin-bottom: 16px;
}

.drawer-form-item:last-child {
  margin-bottom: 0;
}

.drawer-label-wrapper {
  display: flex;
  align-items: center;
  
  margin-bottom: 8px;
}

.drawer-label-text {
  line-height: 40px;
  margin-left: 10px;
  font-size: 14px;
  width:80px;
  font-weight: 500;
  color: #475569;
}

/* 抽屉输入框样式 */
.drawer-input >>> .el-input__inner,
.drawer-select >>> .el-input__inner,
.drawer-cascader >>> .el-input__inner {
  height: 40px;
  line-height: 40px;
  width: 100%
}


.drawer-method-url >>> .el-input-group__prepend {
  background: transparent;
  border: none;
  padding: 0;
}

.drawer-method-select {
  width: 120px;
}

.drawer-method-select >>> .el-input__inner {
  border-radius: 10px 0 0 10px;
  border-right: 1px solid #e2e8f0;
}

.drawer-method-url >>> .el-input__inner {
  border-radius: 0 10px 10px 0;
}

/* 抽屉单选按钮组样式 */
.drawer-radio-group >>> .el-radio-button__inner {
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.drawer-radio-group >>> .el-radio-button:first-child .el-radio-button__inner {
  border-radius: 10px 0 0 10px;
}

.drawer-radio-group >>> .el-radio-button:last-child .el-radio-button__inner {
  border-radius: 0 10px 10px 0;
}

.drawer-radio-group >>> .el-radio-button__orig-radio:checked + .el-radio-button__inner {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-color: transparent;
  color: white;
  box-shadow: none;
}

/* 抽屉子标签页样式 */
.drawer-sub-tabs >>> .el-tabs__header {
  margin: 0 0 16px 0;
  padding: 0;
}

.drawer-sub-tabs >>> .el-tabs__nav-wrap::after {
  background-color: #e2e8f0;
}

.drawer-sub-tabs >>> .el-tabs__content {
  flex: 1;
}

/* 请求体类型头部 */
.body-type-header {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.drawer-sub-select {
  width: 150px;
}

/* 抽屉按钮样式 */
.drawer-confirm-btn {
  padding: 10px 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.drawer-confirm-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.drawer-cancel-btn {
  padding: 10px 24px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.drawer-cancel-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateY(-1px);
}

.drawer-send-btn {
  /* width: 100%; */
  float: right;
}

/* 抽屉页脚样式 */
.drawer-footer {
  padding: 20px 20px 0px 20px;
  border-top: 1px solid #f1f5f9;
  background: white;
  z-index: 1000;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 高级Mock管理样式 */
.mock-management {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mock-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.drawer-add-btn {
  padding: 10px 20px;
  border-radius: 10px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drawer-add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.drawer-add-btn .el-icon {
  margin-right: 8px;
  font-size: 16px;
}

.mock-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.mock-link {
  font-size: 14px;
  color: #3b82f6;
}

/* 响应标签页样式 */
.response-tabs >>> .el-tabs__new-tab {
  margin-left: 8px;
  border-radius: 8px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #64748b;
}

.response-tabs >>> .el-tabs__new-tab:hover {
  background: #e2e8f0;
  color: #3b82f6;
}

/* 隐藏滚动条但保留功能 */
.api-management-container ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.api-management-container ::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.api-management-container ::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.api-management-container ::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 修复 el-drawer 滚动条问题 */
/* :deep(.api-drawer .el-drawer__body) {
  overflow: auto !important;
} */

:deep(.drawer-form-container) {
  overflow-y: auto;
  max-height: calc(100vh - 220px);
}

/* 右侧内容区域 */
.content-main {
	padding: 0px;
	display: flex;
	flex-direction: column;
	min-height: 0;
	flex: 1;
	width: calc(100% - 320px);
	box-sizing: border-box;
	min-height: calc(100vh - 105px);
	height: calc(100vh - 105px);
	max-height: calc(100vh - 105px);
}

.tab-content-wrapper {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	padding: 0;
	width: 100%;
	height: 100%;
	background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.tab-container {
	flex: 1;
	display: flex;
	min-height: 0;
	width: 100%;
	height: 100%;
	
	box-sizing: border-box;
	align-items: stretch;
}

/* 左侧树形结构 */
.tree-aside {
	display: flex;
	flex-direction: column;
	width: 320px;
	flex-shrink: 0;
	padding-right: 16px;
	box-sizing: border-box;
	height: calc(100vh - 105px);
	max-height: calc(100vh - 105px);
}

.tree-card {
	background: white;
	border: none;
	padding-right: 0px;
	border-radius: 16px;
	display: flex;
	flex-direction: column;
	width: 100%;
	height: calc(100vh - 105px);
	box-sizing: border-box;
	position: relative;
}

.tree-card-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	/* min-height: calc(100vh - 190px); */
	
	overflow-x: hidden;
	/* height: calc(100vh - 190px); */
}

.tree-header {
	padding: 20px 20px 16px;
	margin-bottom:10px;
	border-bottom: 1px solid #f1f5f9;
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-shrink: 0;
}

.tree-title {
	margin: 0;
	font-size: 18px;
	font-weight: 600;
	color: #1a1a1a;
	display: flex;
	align-items: center;
	gap: 8px;
}

.tree-title::before {
	content: '';
	width: 4px;
	height: 20px;
	background: linear-gradient(135deg, #10b981 0%, #059669 100%);
	border-radius: 2px;
}

.tree-search-input {
	margin: 16px 20px;
	flex-shrink: 0;
}

:deep(.tree-search-input .el-input__inner) {
	border-radius: 10px;
	border: 1px solid #e2e8f0;
	background: #f8fafc;
	padding: 0 16px 0 40px;
	height: 36px;
	line-height: 36px;
	transition: all 0.3s ease;
}

:deep(.tree-search-input .el-input__inner:hover) {
	border-color: #cbd5e1;
	background: white;
}

:deep(.tree-search-input .el-input__inner:focus) {
	border-color: #10b981;
	box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

:deep(.tree-search-input .el-input__prefix) {
	display: flex;
	align-items: center;
	justify-content: center;
	left: 12px;
	color: #94a3b8;
}

.tree-wrapper {
	flex: 1;
	padding: 0 0px 16px;
	overflow-y: auto;
	box-sizing: border-box;
}

.custom-tree {
	background: transparent;
	overflow-x: hidden;
	overflow-y: auto;
	height: calc(100vh - 340px);
	width: 100%;
}

:deep(.custom-tree .el-tree-node__content) {
	height: 40px;
	border-radius: 8px;
	margin-bottom: 4px;
	transition: all 0.3s ease;
}

:deep(.custom-tree .el-tree-node__content:hover) {
	background-color: #f1f8ff;
}

:deep(.custom-tree .el-tree-node:focus > .el-tree-node__content) {
	background-color: #ebf5ff;
}

:deep(.custom-tree .el-tree-node.is-current > .el-tree-node__content) {
	background: linear-gradient(135deg, #ebf5ff 0%, #dbeafe 100%);
	/* border: 1px solid #3b82f6; */
}

.custom-tree-node {
	display: flex;
	align-items: center;
	width: 100%;
	padding-right: 8px;
}

.node-content {
	display: flex;
	align-items: center;
	gap: 8px;
	flex: 1;
	overflow: hidden;
}

.node-label {
	display: flex;
	align-items: center;
	gap: 8px;
	font-size: 14px;
	font-weight: 500;
	color: #334155;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	flex: 1;
}



.icon-folder-tree {
	width: 16px;
	height: 16px;
	display: inline-block;
	background-size: contain;
	background-repeat: no-repeat;
	flex-shrink: 0;
}

.icon-folder-tree {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z'/%3E%3C/svg%3E");
}

.icon-folder-tree-root {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23f59e0b' d='M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z'/%3E%3C/svg%3E");
}

.node-actions {
	opacity: 0;
	transition: opacity 0.3s ease;
}

:deep(.custom-tree .el-tree-node__content:hover .node-actions) {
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

.tree-footer {
	padding: 0px;
	margin-top: 15px;
	/* border-top: 1px solid #f1f5f9; */
	flex-shrink: 0;
	background: white;
	position: relative;
	z-index: 2;
}

.tree-divider {
	margin: 0;
}

.tree-actions {
	display: flex;
	justify-content: space-between;
	gap: 12px;
}

.tree-action-btn {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	border-radius: 8px;
	font-weight: 500;
}

.tree-action-btn .el-icon {
	font-size: 14px;
}

:deep(.el-drawer__body) {
  padding: 20 !important;
  overflow: hidden !important;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>