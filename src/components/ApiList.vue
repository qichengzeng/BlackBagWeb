<template>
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
							style='width: 240px;'
							v-model="filterServiceText" 
							placeholder="请输入模块名称" 
							class="tree-search-input"
							clearable
						  >
							<template #prefix>
								<el-icon><Search /></el-icon>
							</template>
						  </el-input>
						  
						  <div class="tree-wrapper">
							  <el-tree 
								ref="treeServiceRef"
								highlight-current
								node-key='id'
								:expand-on-click-node='false'
								@current-change='moduleServiceSelect'
								:current-node-key='selectServiceNode'
								:filter-node-method="filterServiceNode"
								:data='serviceModuleTree' 
								:props="treeProps" 
								class="custom-tree"
							  >
								<template #default="{ node, data }">
									<div class="custom-tree-node">
									  <el-tooltip 
										:content="node.label" 
										placement="right" 
										effect="dark"
										v-if='node.label.length > 16'
									  >
										<span class="node-label">
										  <i :class="getNodeIcon(data)" class="node-icon"></i>
										  {{ node.label.slice(0, 16) }}...
										</span>
									  </el-tooltip>
									  <span v-else class="node-label">
										<i :class="getNodeIcon(data)" class="node-icon"></i>
										{{ node.label }}
									  </span>
									</div>
								</template>
							  </el-tree>
						  </div>
					  </div>
					  <el-divider style='margin: 15px'></el-divider>
					  <div class="tree-footer">
						<div class="tree-actions">
							<el-button 
							  @click="expandServiceAllNodes" 
							  type="primary" 
							  plain
							  size="small"
							  class="tree-action-btn"
							>
								<el-icon><Expand /></el-icon>全部展开
							</el-button>
							<el-button 
							  @click="collapseServiceAllNodes" 
							  type="info" 
							  plain
							  size="small"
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
			          <!-- <el-col :xs="24" :sm="12" :md="8" :lg="6">
			            <el-form-item class="inline-form-item">
			              <div class="inline-label-wrapper">
			                <i class="icon-service"></i>
			                <span class="inline-label-text">所属服务</span>
			              </div>
			              <el-select 
			                v-model="apiSearch.service" 
			                placeholder="请选择所属服务" 
			                clearable
			                filterable
			                class="select-inline"
			                :teleported='false'
			              >
			                <el-option 
			                  v-for="service_obj in service_list.results" 
			                  :key="service_obj.id"
			                  :label="service_obj.name" 
			                  :value="service_obj.id" 
			                />
			              </el-select>
			            </el-form-item>
			          </el-col> -->
			          
			          <!-- <el-col :xs="24" :sm="12" :md="8" :lg="6">
			            <el-form-item class="inline-form-item">
			              <div class="inline-label-wrapper">
			                <i class="icon-module"></i>
			                <span class="inline-label-text">所属模块</span>
			              </div>
			              <el-cascader 
			  			  style='widht:100%'
			                :teleported='false'
			                collapse-tags 
			                v-model='apiSearch.module_list' 
			                :options="service_module_list" 
			                :props="props" 
			                clearable 
			                class="select-inline"
			              />
			            </el-form-item>
			          </el-col> -->
			          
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
			                class="select-inline"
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
			                class="select-inline"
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
			                class="select-inline"
			                :teleported='false'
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
			                class="select-inline"
			                :teleported='false'
			  			  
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
			                class="select-inline"
			                :teleported='false'
			              >
			                <el-option 
			                  v-for="(label, value) in api_status" 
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
			                class="select-inline"
			                :teleported='false'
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
			                class="select-inline"
			                :teleported='false'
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
					:max-height="'calc(100vh - 510px)'" 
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
			              <el-link type="primary" @click="copyUrl(scope.row.url)" class="url-link">
			                <el-icon class="copy-icon">
			                  <CopyDocument />
			                </el-icon>
			                {{ scope.row.url }}
			              </el-link>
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
			        
			        <el-table-column 
			          label="创建人" 
			          prop="create_by_name" 
			          width="120" 
			          align="center"
			          class-name="creator-column"
			        />
			        
			        <el-table-column 
			          label="更新人" 
			          prop="update_by_name" 
			          width="120" 
			          align="center"
			          class-name="updater-column"
			        />
			        
			        <el-table-column 
			          label="创建时间" 
			          prop="create_time" 
			          sortable 
			          width="170" 
			          align="center"
			          class-name="time-column"
			        >
			          <template #default="scope">
			            <div class="time-cell">
			              <i class="icon-time"></i>
			              <span>{{ formatTime(scope.row.create_time) }}</span>
			            </div>
			          </template>
			        </el-table-column>
			        
			        <el-table-column 
			          label="更新时间" 
			          prop="update_time" 
			          sortable 
			          width="170" 
			          align="center"
			          class-name="time-column"
			        >
			          <template #default="scope">
			            <div class="time-cell">
			              <i class="icon-time"></i>
			              <span>{{ formatTime(scope.row.update_time) }}</span>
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
			        :teleported='false'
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
          <el-select v-model="apiExportSet.exportType" class="dialog-select" placeholder="请选择类型">
            <el-option label="open-api-json" value="open-api-json"/>
          </el-select>
        </el-form-item>
        <el-form-item label="所属服务" prop='service'>
          <el-select v-model="apiExportSet.service" placeholder="请选择" clearable :teleported='false' class="dialog-select">
            <el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="uri前缀">
          <el-input v-model="apiExportSet.uri" placeholder="请输入uri前缀" class="dialog-input"></el-input>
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
    <el-dialog v-model="mockVisible" :title="mockTitle" width="1200" draggable class="elegant-dialog" style="max-height: 820px;">
      <el-form :model="apiMockForm" label-position='top' :rules="mockRules" ref='mockRef' :disabled='readMockView'>
        <el-form-item label="MockApi名称" prop='name'>
          <el-input v-model="apiMockForm.name" placeholder="请输入MockApi名称" class="dialog-input"></el-input>
        </el-form-item>
        <el-form-item label="MockApi描述" prop='desc'>
          <el-input v-model="apiMockForm.desc" placeholder="请输入MockApi描述" type='textarea' class="dialog-input"></el-input>
        </el-form-item>
        <el-collapse v-model="active_request_collapse" @change="handleChange" accordion>
          <el-collapse-item title="触发条件" name="request">
            <el-tabs v-model="mock_active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
              <el-tab-pane label="请求头" name="headers" lazy='true'>
                <MockHeader :tableData='apiMockForm.headers' :func_list='func_list' :height="250" :check_methods="check_methods"></MockHeader>
              </el-tab-pane>
              <el-tab-pane label="请求参数" name="params" lazy='true'>
                <MockParams :tableData='apiMockForm.params' :func_list='func_list' :height='250' :check_methods='check_methods'></MockParams>
              </el-tab-pane>
              <el-tab-pane label="请求体" name="Body">
                <el-row>
                  <el-radio-group v-model="apiMockForm.body_type" style="margin-top: -10px;">
                    <el-radio :value="1" size="large">Json</el-radio>
                    <el-radio :value="2" size="large">Form-data</el-radio>
                  </el-radio-group>
                  <el-form-item v-if='apiMockForm.body_type === 1' label="JSON根类型" style="margin-bottom: 0px;" label-width="120px" label-position="right">
                    <el-select v-model="apiMockForm.api_json_type" style='width: 150px; margin-bottom: 10px;' class="dialog-select">
                      <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
                    </el-select>
                  </el-form-item>
                </el-row>
                <MockJson :tableData='apiMockForm.json' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 1'></MockJson>
                <MockData :tableData='apiMockForm.data' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 2'></MockData>
              </el-tab-pane>
            </el-tabs>
          </el-collapse-item>
          <el-collapse-item title="响应体" name="response">
            <el-row>
              <el-col :span="8">
                <el-radio-group v-model="apiMockForm.response_type">
                  <el-radio :value="2" size="large">跟随 API 文档</el-radio>
                  <el-radio :value="1" size="large">Json</el-radio>	  
                </el-radio-group>
              </el-col>
            </el-row>
            <el-row>
              <el-tooltip content='JSON根类型' v-if='apiMockForm.response_type === 1'>
                <el-select v-model="apiMockForm.api_response_type" style='width: 150px; margin-bottom: 10px;' class="dialog-select">
                  <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
                </el-select>
              </el-tooltip>
              <el-col :span="2">
                <el-tooltip content="响应状态码">
                  <el-select style="float: right;"
                    v-if='apiMockForm.response_type === 1'
                    v-model="apiMockForm.status_code"
                    filterable
                    allow-create
                    default-first-option
                    :reserve-keyword="false"
                    placeholder="请选择或输入响应状态码"
                    class="dialog-select"
                  >
                    <el-option
                      v-for="item in http_status"
                      :key="item"
                      :label="item"
                      :value="item"
                    />
                  </el-select>
                </el-tooltip>
              </el-col>
              <el-col :span="2">
                <el-tooltip content="响应延迟时间">
                  <el-input-number v-model="apiMockForm.timeout" :min="0" :max="5000" v-if='apiMockForm.response_type === 1' class="dialog-input" />
                </el-tooltip>
              </el-col>
            </el-row>
            <MockResponse :tableData='apiMockForm.response' :func_list='func_list' :height='250' :check_method='check_methods' v-if='apiMockForm.response_type === 1'></MockResponse>
            <el-link v-if='apiMockForm.response_type === 2' type="success" style="margin-right: 20px;" :underline="false">系统会根据 API 文档返回参数自动生成返回内容，当 API 文档变更时，返回结果也会实时变更，每次返回必定是不同的随机数据。</el-link>
          </el-collapse-item>
        </el-collapse>
      </el-form>
      <template #footer>
        <div class="dialog-footer" v-if='!readMockView'>
          <el-button @click="()=>{mockVisible = false}" class="dialog-cancel-btn">取消</el-button>
          <el-button type="primary" @click="saveMock" class="dialog-confirm-btn">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 创建/编辑接口抽屉 -->
    <el-drawer v-model="CreateApiVisible" :with-header='false' direction="rtl" size="calc(100vw)" :show-close='true' destroy-on-close @close='()=>{this.isRunApi=false}'>
      <el-dialog v-model="responseStatusVisible" title="新增响应返回体" width="300" append-to-body='append_to_body' :show-close='show_close' class="elegant-dialog">
        <el-select
          :disabled='disabled'
          v-model="response_status"
          filterable
          allow-create
          default-first-option
          :reserve-keyword="false"
          placeholder="请选择或输入响应状态码"
          class="dialog-select"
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
      <el-card style="margin: 0px; min-height: 800px;">
        <el-tabs v-model="active_api_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
          <el-tab-pane :label="apiTitle" name="doc" lazy='true'>
            <div style="clear: both;" >
              <el-form :model="apiForm" style='margin:20px' :disabled='readView' class='body' :rules="saveRules" ref='saveRef'>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="接口名称" prop="name">
                      <el-input v-model="apiForm.name" class="dialog-input"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="7" >
                    <el-form-item label="所属模块" prop="module" label-width="80">
                      <el-cascader collapse-tags v-model='apiForm.module' :options="service_module_list" :props="moduleProps" clearable style="width: 100%;" class="dialog-select"/>
                    </el-form-item>
                  </el-col>
                  <el-col :span='5'>
                    <el-form-item label="所属服务" prop="service">
                      <el-select v-model="apiForm.service" clearable class="dialog-select">
                        <el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="4">
                    <el-form-item label="请求方法" prop="method" >
                      <el-select v-model="apiForm.method" clearable class="dialog-select">
                        <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="接口地址" prop="url">
                      <el-input v-model="apiForm.url" placeholder="url请以'/'开头" class="dialog-input"/>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="接口状态" prop="status" label-width="80">
                      <el-radio-group v-model="apiForm.status">
                        <el-radio-button v-for='(value, label) in api_status':value="value">{{ label }}</el-radio-button>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
                <div class='api_request_info'>
                  <el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
                    <el-tab-pane label="请求头" name="headers" lazy='true'>
                      <Header :bind_case_data='[]' :tableData='apiForm.headers' :func_list='func_list'></Header>
                    </el-tab-pane>
                    <el-tab-pane label="请求参数" name="params" lazy='true'>
                      <Params :bind_case_data='[]' :tableData='apiForm.params' :func_list='func_list'></Params>
                    </el-tab-pane>
                    <el-tab-pane label="请求体" name="body">
                      <el-row>
                        <el-radio-group v-model="apiForm.body_type" style="margin-top: -10px;">
                          <el-radio :value="1" size="large">Json</el-radio>
                          <el-radio :value="2" size="large">Form-data</el-radio>
                        </el-radio-group>
                        <el-form-item label-width="120px" label="JSON根类型" v-if='apiForm.body_type === 1' style="margin-bottom: 0px;">
                          <el-select v-model="apiForm.api_json_type" style='width: 150px; margin-bottom: 10px;' class="dialog-select">
                            <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
                          </el-select>
                        </el-form-item>
                      </el-row>
                      <Data :bind_case_data='[]' :tableData='apiForm.data' :func_list='func_list' v-if='apiForm.body_type === 2'></Data>
                      <Json :bind_case_data='[]' :tableData='apiForm.json' :func_list='func_list' v-if='apiForm.body_type === 1'></Json>
                    </el-tab-pane>
                    <el-tab-pane label="响应体" name="response" v-if='!isRunApi'>
                      <el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
                        <el-tab-pane v-for="(item, index) in apiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
                          <Response :bind_case_data='[]' :tableData='item.response_data' :func_list='func_list'></Response>
                        </el-tab-pane>
                      </el-tabs>
                    </el-tab-pane>
                    <el-tab-pane label="响应结果" name="Result" v-if='api_test_result' lazy='true'>
                      <BodyEdit :bind_case_data='[]' v-model='this.api_test_result'></BodyEdit>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </el-form>
            </div> 
          </el-tab-pane>
          <el-tab-pane label="接口测试" name="test" lazy='true' v-if='!isAdd && !readView'>
            <div style="clear: both;" >
              <el-form :model="testApiForm" style='margin:20px' :disabled='readView' class='body' :rules="runRules" ref='runRef'>
                <el-row :gutter="20">
                  <el-col :span="10">
                    <el-form-item label="接口名称" prop="name">
                      <el-input v-model="testApiForm.name" class="dialog-input" size='large'></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="7" >
                    <el-form-item label="所属模块" prop="module" label-width="80">
                      <el-cascader size='large' collapse-tags v-model='testApiForm.module' :options="service_module_list" :props="moduleProps" clearable style="width: 100%;" class="dialog-select"/>
                    </el-form-item>
                  </el-col>
                  <el-col :span='7'>
                    <el-form-item label="所属服务" prop="service">
                      <el-select v-model="testApiForm.service" clearable class="dialog-select" size='large'>
                        <el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="6">
                    <el-form-item label="请求域名" label-width="70" prop="host">
                      <el-input v-model="testApiForm.host" class="dialog-input"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="4">
                    <el-form-item label="请求方法" prop="method">
                      <el-select v-model="testApiForm.method" clearable class="dialog-select" size='large'>
                        <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="接口地址" prop="url">
                      <el-input v-model="testApiForm.url" placeholder="url请以'/'开头" class="dialog-input"/>
                    </el-form-item>
                  </el-col>
                  <el-col :span="2">
                    <el-button type="primary" @click='testApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi' class="dialog-confirm-btn">发送</el-button>
                  </el-col>
                </el-row>
                <div class='api_request_info'>
                  <el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
                    <el-tab-pane label="请求头" name="headers" lazy='true'>
                      <Header :bind_case_data='[]' :tableData='testApiForm.headers' :func_list='func_list'></Header>
                    </el-tab-pane>
                    <el-tab-pane label="请求参数" name="params" lazy='true'>
                      <Params :bind_case_data='[]' :tableData='testApiForm.params' :func_list='func_list'></Params>
                    </el-tab-pane>
                    <el-tab-pane label="请求体" name="body">
                      <el-row>
                        <el-radio-group v-model="testApiForm.body_type" style="margin-top: -10px;">
                          <el-radio :value="1" size="large">Json</el-radio>
                          <el-radio :value="2" size="large">Form-data</el-radio>
                        </el-radio-group>
                        <el-form-item label-width="120px" label="JSON根类型" v-if='testApiForm.body_type === 1' style="margin-bottom: 0px;">
                          <el-select v-model="testApiForm.api_json_type" style='width: 150px; margin-bottom: 10px;' class="dialog-select">
                            <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
                          </el-select>
                        </el-form-item>
                      </el-row>
                      <Data :bind_case_data='[]' :tableData='testApiForm.data' :func_list='func_list' v-if='testApiForm.body_type === 2'></Data>
                      <Json :bind_case_data='[]' :tableData='testApiForm.json' :func_list='func_list' v-if='testApiForm.body_type === 1'></Json>
                    </el-tab-pane>
                    <el-tab-pane label="响应体" name="response" v-if='!isRunApi'>
                      <el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
                        <el-tab-pane v-for="(item, index) in testApiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
                          <Response :bind_case_data='[]' :tableData='item.response_data' :func_list='func_list'></Response>
                        </el-tab-pane>
                      </el-tabs>
                    </el-tab-pane>
                    <el-tab-pane label="响应结果" name="Result" v-if='api_test_result' lazy='true'>
                      <BodyEdit :bind_case_data='[]' v-model='this.api_test_result'></BodyEdit>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </el-form>
            </div> 
          </el-tab-pane>
          <el-tab-pane label="高级Mock" name="mock" v-if='!isAdd' lazy='true' style='margin: 20px;'>
            <div style="padding-top: 10px; padding-bottom: 10px; background-color: white;" class='btn_right'>
              <el-button v-if='permission.has_add_permission && !readView' @click="addMockApi" type='primary' class="add-btn">新增</el-button>
              <el-tooltip content="快速测试"> 
                <el-icon :size="size" :color="color" style="float: right;margin-bottom: 10px; margin-right: 15px;" @click="mockTestChange" v-if="(permission.has_add_permission || permission.has_edit_permission) && !readView && api_mock_list.results.length !=0">
                  <Position />
                </el-icon>
              </el-tooltip>
              <el-tooltip content="复制">
                <el-icon :size="size" :color="color" style="float: right;margin-bottom: 10px; margin-right: 15px;" @click="copy">
                  <CopyDocument />
                </el-icon>
              </el-tooltip>
              <el-link type="primary" style="float: right; margin-right: 20px;" :underline="false">示例调用地址 : {{ $api.base_url }}/api_mock/{{ apiForm.id }}{{ apiForm.url }}</el-link>
            </div>
            <div class="table-wrapper">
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
                <el-table-column label="创建人" prop="create_by_name" width="150" align="center" class-name="creator-column"/>
                <el-table-column label="更新人" prop="update_by_name" width="150" align="center" class-name="updater-column"/>
                <el-table-column label="创建时间" prop="create_time" sortable width="180" align="center" class-name="time-column">
                  <template #default="scope">
                    <div class="time-cell">
                      <i class="icon-time"></i>
                      <span>{{ formatTime(scope.row.create_time) }}</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="更新时间" prop="update_time" sortable width="180" align="center" class-name="time-column">
                  <template #default="scope">
                    <div class="time-cell">
                      <i class="icon-time"></i>
                      <span>{{ formatTime(scope.row.update_time) }}</span>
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
          </el-tab-pane>
          <el-tab-pane label="Mock测试" name="mock_test" lazy='true' v-if='mockTestVisible && !isAdd'>
            <div style="clear: both;" >
              <el-form :model="mockTestForm" style='margin:20px' :disabled='readView' class='body'>
                <el-row :gutter="20">
                  <el-col :span="6">
                    <el-form-item label="请求方法" >
                      <el-select v-model="mockTestForm.method" class="dialog-select">
                        <el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="16">
                    <el-form-item label="接口地址">
                      <el-input v-model="mockTestForm.url" placeholder="url请以'/'开头" disabled class="dialog-input"/>
                    </el-form-item>
                  </el-col>
                  <el-col :span="2">
                    <el-button type="primary" @click='testMockApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi' class="dialog-confirm-btn">发送</el-button>
                  </el-col>
                </el-row>
                <div class='api_request_info'>
                  <el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
                    <el-tab-pane label="请求头" name="headers" lazy='true'>
                      <Header :bind_case_data='[]' :tableData='mockTestForm.headers' :func_list='func_list'></Header>
                    </el-tab-pane>
                    <el-tab-pane label="请求参数" name="params" lazy='true'>
                      <Params :bind_case_data='[]' :tableData='mockTestForm.params' :func_list='func_list'></Params>
                    </el-tab-pane>
                    <el-tab-pane label="请求体" name="body">
                      <el-row>
                        <el-radio-group v-model="mockTestForm.body_type" style="margin-top: -10px;">
                          <el-radio :value="1" size="large">Json</el-radio>
                          <el-radio :value="2" size="large">Form-data</el-radio>
                        </el-radio-group>
                        <el-form-item label="JSON根类型" v-if='mockTestForm.body_type === 1' label-width="120px" style='margin-bottom: 0px;' >
                          <el-select v-model="apiMockForm.api_json_type" style='width: 150px; margin-bottom: 10px;' class="dialog-select">
                            <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
                          </el-select>
                        </el-form-item>
                      </el-row>
                      <Data :bind_case_data='[]' :tableData='mockTestForm.data' :func_list='func_list' v-if='mockTestForm.body_type === 2'></Data>
                      <Json :bind_case_data='[]' :tableData='mockTestForm.json' :func_list='func_list' v-if='mockTestForm.body_type === 1'></Json>
                    </el-tab-pane>
                    <el-tab-pane label="响应结果" name="Result" v-if='mock_api_test_result' lazy='true'>
                      <BodyEdit :bind_case_data='[]' v-model='this.mock_api_test_result'></BodyEdit>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </el-form>
            </div> 
          </el-tab-pane>
        </el-tabs>
      </el-card>
      <template #footer>
        <div style="flex: auto">
          <el-button type="primary" @click="()=>{this.CreateApiVisible=false; this.isRunApi=false; this.getApis()}" class="dialog-cancel-btn">返回</el-button>
          <el-button v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi && !readView  && active_api_tab ==="doc"' type="primary" @click='saveApi' style='margin-right:15px' class="dialog-confirm-btn">保存</el-button>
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
  Search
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
      return Math.max(10, visibleButtons * 48);
    },
    calcMockWidth() {
      let visibleButtons = 0;
      if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 1;
      if (this.permission.has_edit_permission && !this.readView) visibleButtons += 1;
      if (this.permission.has_delete_permission && !this.readView) visibleButtons += 1;
      return Math.max(10, visibleButtons * 48);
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
      api_test_result: '',
	  filterServiceText: '',
      mock_api_test_result: '',
	  serviceModuleTree: [],
      func_list: [],
      active_request_collapse: 'request',
      mock_active_request_tab: 'Body',
      json_root_type: ['object', 'array'],
      active_request_tab: 'body',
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
      moduleSave:{
        project: '',
        name: '',
        plant: '',
        module: '',
      },
      role_names: [],
      size: '20px',
      color: '#409EFF',
      check_methods: [],
      response_tab_active: '0',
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
    CopyDocument
  },
  watch: {
    filterText(val) {
      if (this.$refs.treeRef) {
        this.$refs.treeRef.filter(val)
      }
    },
    filterServiceText(val) {
      if (this.$refs.treeServiceRef) {
        this.$refs.treeServiceRef.filter(val)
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
	handleTreeSearch() {
		if (this.$refs.treeRef) {
			this.$refs.treeRef.filter(this.filterText)
		}
	},
	handleServiceTreeSearch() {
		if (this.$refs.treeServiceRef) {
			this.$refs.treeServiceRef.filter(this.filterServiceText)
		}
	},
	
	expandServiceAllNodes() {
		if (this.$refs.treeServiceRef) {
			const allNodes = this.$refs.treeServiceRef.store._getAllNodes();
			allNodes.forEach(node => {
				node.expanded = true;
			});
		}
	},
	collapseServiceAllNodes() {
		if (this.$refs.treeServiceRef) {
			const allNodes = this.$refs.treeServiceRef.store._getAllNodes();
			allNodes.forEach(node => {
				node.expanded = false;
			});
		}
	},
	
	getNodeIcon(data) {
		// 根据节点类型返回不同的图标
		if (data.id < 0) {
			return 'icon-folder'
		}
		return 'icon-module'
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
          this.apiSearch[key] = []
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
    handleChange() {
      // 处理折叠面板变化
    },
    handleClick() {
      // 处理标签页点击
    }
  },
  created() {
    this.getAllServiceModule()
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
  padding: 15px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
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
  padding: 15px 24px 0px 24px;
}

/* 内联表单样式 */
.inline-form {
  margin-bottom: 0;
}

.inline-form-item {
  margin-bottom: 0;
  display: flex;
  align-items: center;
  height: 56px; /* 固定高度确保对齐 */
}

.inline-label-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 100px; /* 固定标签宽度，确保对齐 */
  flex-shrink: 0;
}

.inline-label-text {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  white-space: nowrap; /* 防止文字换行 */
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

/* URL单元格样式 */
.url-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.url-link {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
}

.copy-icon {
  cursor: pointer;
  transition: all 0.3s ease;
}

.copy-icon:hover {
  color: #3b82f6;
  transform: scale(1.1);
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

.time-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #64748b;
  font-size: 13px;
}

.icon-time {
  width: 14px;
  height: 14px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2364748b' d='M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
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
.dialog-input >>> .el-textarea__inner {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  padding: 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.dialog-select >>> .el-input__inner:hover,
.dialog-input >>> .el-input__inner:hover,
.dialog-input >>> .el-textarea__inner:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dialog-select >>> .el-input__inner:focus,
.dialog-input >>> .el-input__inner:focus,
.dialog-input >>> .el-textarea__inner:focus {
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

/* 抽屉样式 */
.el-drawer >>> .el-drawer__body {
  display: flex;
  flex-direction: column;
  padding: 0;
}

.el-drawer >>> .el-drawer__header {
  margin: 0;
  padding: 20px;
  border-bottom: 1px solid #f1f5f9;
}

.el-drawer >>> .el-drawer__footer {
  padding: 20px;
  border-top: 1px solid #f1f5f9;
}

/* Mock表格中的开关样式 */
.enable-switch >>> .el-switch__core {
  border-color: #e2e8f0;
}

.enable-switch >>> .el-switch__core:after {
  background-color: #ffffff;
}

.enable-switch >>> .is-checked .el-switch__core {
  border-color: #10b981;
  background-color: #10b981;
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .api-management-container {
    padding: 16px;
  }
  
  .filter-card .filter-header,
  .filter-card .filter-form-wrapper,
  .content-card .content-header,
  .content-card .table-wrapper {
    padding: 16px 20px;
  }
}

@media screen and (max-width: 992px) {
  .inline-label-wrapper {
    min-width: 80px;
  }
  
  .inline-label-text {
    font-size: 13px;
  }
}

@media screen and (max-width: 768px) {
  .api-management-container {
    padding: 12px;
  }
  
  .filter-card .filter-header {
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
  
  .content-actions {
    flex-direction: column;
    width: 100%;
    gap: 10px;
  }
  
  .add-btn,
  .import-btn {
    width: 100%;
  }
  
  .table-wrapper {
    overflow-x: auto;
  }
  
  .elegant-table {
    min-width: 1200px;
  }
  
  .pagination-wrapper {
    padding: 15px 20px;
  }
  
  /* 响应式调整内联表单 */
  .inline-form-item {
    height: auto;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }
  
  .inline-label-wrapper {
    min-width: 80px;
    margin-bottom: 8px;
  }
  
  .input-inline >>> .el-input__inner,
  .select-inline >>> .el-input__inner,
  .cascader-inline >>> .el-input__inner {
    margin-left: 0;
    margin-top: 4px;
  }
  
  .select-inline,
  .cascader-inline {
    margin-left: 0;
    margin-top: 4px;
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

/* 抽屉内部样式 */
.api_request_info {
  margin-top: 20px;
}

.btn_right {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.body {
  padding: 20px;
}

.el-tabs {
  background-color: white;
}

.el-collapse {
  margin-top: 20px;
}

.el-radio-group {
  margin-bottom: 15px;
}

.el-tooltip {
  margin-right: 10px;
}

.el-link {
  margin-top: 10px;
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
	min-height: calc(100vh - 100px);
	height: calc(100vh - 100px);
	max-height: calc(100vh - 100px);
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
	min-height: 0;
	width: 320px;
	flex-shrink: 0;
	padding-right: 16px;
	box-sizing: border-box;
	height: calc(100vh - 100px);
}

.tree-card {
	background: white;
	border: none;
	border-radius: 16px;
	display: flex;
	flex-direction: column;
	min-height: 0;
	width: 100%;
	height: calc(100vh - 100px);
	box-sizing: border-box;
	position: relative;
}

.tree-card-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	overflow-y: auto;
	overflow-x: hidden;
	height: calc(100vh - 220px);
}

.tree-header {
	padding: 20px 20px 16px;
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
	padding: 0 16px 16px;
	overflow-y: auto;
	min-height: 0;
	box-sizing: border-box;
}

.custom-tree {
	background: transparent;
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
	border: 1px solid #3b82f6;
}

.custom-tree-node {
	display: flex;
	align-items: center;
	width: 100%;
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
}

.node-icon {
	width: 16px;
	height: 16px;
	flex-shrink: 0;
}

.icon-folder {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23f59e0b' d='M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.icon-module {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%233b82f6' d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.tree-footer {
	padding: 16px 35px;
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
	position: fixed;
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
</style>