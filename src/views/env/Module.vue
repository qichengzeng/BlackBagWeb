<template>
	<div class="module-management-container">
		<el-card class="main-card elegant-shadow">
			<el-tabs
			  v-model="activeName"
			  type="border-card"
			  class="elegant-tabs"
			  @tab-change="handleTabChange"
			>
			  <el-tab-pane label="服务模块" name="first">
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
								  <el-divider style='margin: 0px'></el-divider>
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
				  		  <div class="content-wrapper">
							  <!-- 搜索区域 -->
							  <el-card class="search-card elegant-shadow">
							  	<div class="search-header">
									<div class="header-title-section">
										<i class="icon-search"></i>
										<h3 class="search-title">服务模块筛选</h3>
										<el-tag size="small" type="info" effect="plain">精准查询</el-tag>
									</div>
									<div class="header-action-section">
										<el-button 
										  @click="serviceReset" 
										  class="reset-btn"
										  size="small"
										>
											<el-icon><Refresh /></el-icon>重置
										</el-button>
										<el-button 
										  type="primary" 
										  @click="serviceSearch" 
										  class="search-btn"
										  size="small"
										>
											<el-icon><Search /></el-icon>查询
										</el-button>
									</div>
							  	</div>
								
								<div class="search-body">
									<el-form 
									  :model="serviceModuleSearch" 
									  class="search-form inline-form"
									  label-position="left"
									>
										<el-row :gutter='20'>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-module"></i>
														<span class="inline-label-text">模块名称</span>
													</div>
													<el-input 
													  v-model="serviceModuleSearch.name" 
													  placeholder="请输入模块名称" 
													  clearable
													  class="select-inline"
													/>
												</el-form-item>
											</el-col>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-service"></i>
														<span class="inline-label-text">服务名称</span>
													</div>
													<el-select 
													  v-model="serviceModuleSearch.service" 
													  placeholder="请选择所属服务" 
													  clearable
													  class="select-inline"
													>
														<el-option 
														  v-for="service_obj in service_list.results" 
														  :key="service_obj.id"
														  :label='service_obj.name' 
														  :value="service_obj.id" 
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
													  v-model="serviceModuleSearch.create_by" 
													  placeholder="请选择创建人" 
													  clearable 
													  filterable
													  class="select-inline"
													>
														<el-option 
														  v-for="user_obj in user_list" 
														  :key="user_obj.id"
														  :label='user_obj.username' 
														  :value="user_obj.id" 
														/>
													</el-select>
												</el-form-item>
											</el-col>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-updater"></i>
														<span class="inline-label-text">更新人</span>
													</div>
													<el-select 
													  v-model="serviceModuleSearch.update_by" 
													  placeholder="请选择更新人" 
													  clearable 
													  filterable
													  class="select-inline"
													>
														<el-option 
														  v-for="user_obj in user_list" 
														  :key="user_obj.id"
														  :label='user_obj.username' 
														  :value="user_obj.id" 
														/>
													</el-select>
												</el-form-item>
											</el-col>
										</el-row>
									</el-form>
								</div>
							  </el-card>
				  		  
				  		    <!-- 新增/编辑对话框 -->
				  		    <el-dialog 
							  v-model="editDialogVisible" 
							  :title="title" 
							  width='600'
							  class="elegant-dialog"
							  :close-on-click-modal="false"
							  @close="handleDialogClose('serviceModule')"
							>
				  		  	  <div class="dialog-content">
								  <el-form 
									:model="serviceModuleSave" 
									label-position='top' 
									:disabled='serviceModuleView' 
									:rules="serviceModuleRules" 
									ref='serviceModuleRef'
									class="dialog-form"
								  >
									<el-form-item  prop='name' class="dialog-form-item-full">
										<div class="dialog-label">
											<i class="icon-module-dialog"></i>
											模块名称
										</div>
										<el-input 
										  v-model="serviceModuleSave.name" 
										  autocomplete="off" 
										  placeholder="请输入模块名称"
										  class="dialog-input-full"
										  :maxlength="50"
										  show-word-limit
										/>
									</el-form-item>
								  </el-form>
				  		  	  </div>
				  		  	  <template #footer>
				  		  		<div class="dialog-footer" v-if='!serviceModuleView'>
				  		  		  <el-button @click="editDialogVisible = false" class="dialog-cancel-btn">取消</el-button>
				  		  		  <el-button 
									v-if='permission.has_add_permission || permission.has_edit_permission' 
									type="primary" 
									@click="serviceSave"
									class="dialog-confirm-btn"
								  >
									保存
								  </el-button>
				  		  		</div>
				  		  	  </template>
				  		    </el-dialog>
							
							<!-- 表格区域 -->
							<el-card class="table-card elegant-shadow">
								<div class="table-header">
									<div class="header-title-section">
										<div class="title-with-stats">
											<h3 class="table-title">服务模块列表</h3>
											<div class="stats-info">
												<div class="stat-item">
													<span class="stat-label">总计</span>
													<span class="stat-value">{{ service_module_list.count || 0 }}</span>
												</div>
												<div class="stat-item">
													<span class="stat-label">当前页</span>
													<span class="stat-value">{{ service_module_list.results ? service_module_list.results.length : 0 }}</span>
												</div>
											</div>
										</div>
									</div>
									<div class="header-action-section">
										<el-button 
										  v-if='permission.has_add_permission' 
										  @click="addServiceModule"  
										  type='primary'
										  class="add-btn"
										>
											<el-icon><Plus /></el-icon>新增模块
										</el-button>
									</div>
								</div>
								
								<div class="table-wrapper">
									<el-table 
									  :data="service_module_list.results" 
									  :max-height="'calc(100vh - 600px)'" 
									  class='elegant-table'
									  :header-row-style="headerRowStyle"
									  @row-click="handleRowClick"
									>
										<el-table-column label="序号" width="70" type="index" align="center">
											<template #default="scope">
												<div class="index-cell">
													{{ scope.$index + 1 + (page_size_params.page - 1) * page_size_params.size }}
												</div>
											</template>
										</el-table-column>
										<el-table-column label="模块名称" prop="name" min-width="150" align="center">
											<template #default="scope">
												<div class="name-cell">
													<el-tag 
													  type="primary" 
													  effect="light"
													  class="module-badge"
													>
														<i class="icon-module-table"></i>
														{{ scope.row.name }}
													</el-tag>
												</div>
											</template>
										</el-table-column>
										<el-table-column label="服务名称" prop="service_name" min-width="150" align="center">
											<template #default="scope">
												<el-tag type="success" effect="plain" class="service-tag">
													{{ scope.row.service_name }}
												</el-tag>
											</template>
										</el-table-column>
										<el-table-column label="创建人" prop="create_by_name" width="120" align="center"/>
										<el-table-column label="更新人" prop="update_by_name" width="120" align="center"/>
										<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center">
											<template #default="scope">
												<div class="time-cell">
													<i class="icon-time"></i>
													<span>{{ formatTime(scope.row.create_time) }}</span>
												</div>
											</template>
										</el-table-column>
										<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center">
											<template #default="scope">
												<div class="time-cell">
													<i class="icon-time"></i>
													<span>{{ formatTime(scope.row.update_time) }}</span>
												</div>
											</template>
										</el-table-column>
										<el-table-column align="center" :width='calcMinWidth' label="操作">
											<template #default="scope">
												<div class="action-buttons">
													<el-tooltip content="查看模块" placement="top" effect="dark">
														<el-button 
														  type='success' 
														  v-if="permission.has_read_permission" 
														  class="action-btn view-btn"
														  @click="viewServiceModule(scope.row)"
														  circle
														>
															<el-icon><View /></el-icon>
														</el-button>
													</el-tooltip>
													<el-tooltip content="编辑模块" placement="top" effect="dark">
														<el-button 
														  type='warning' 
														  v-if="permission.has_edit_permission" 
														  class="action-btn edit-btn"
														  @click="editServiceModule(scope.row)"
														  circle
														>
															<el-icon><EditPen /></el-icon>
														</el-button>
													</el-tooltip>
													<el-tooltip content="删除模块" placement="top" effect="dark">
														<el-button 
														  type="danger" 
														  v-if="permission.has_delete_permission" 
														  class="action-btn delete-btn"
														  @click="deleteServiceModule(scope.row.id)"
														  circle
														>
															<el-icon><Delete /></el-icon>
														</el-button>
													</el-tooltip>
												</div>
											</template>
										</el-table-column>
									</el-table>
								</div>
								
								<!-- 分页 -->
								<div class="pagination-wrapper">
									<el-pagination
									  v-model:current-page="page_size_params.page"
									  v-model:page-size="page_size_params.size"
									  :page-sizes="[10, 20, 30, 50]"
									  :hide-on-single-page="false"
									  layout="total, sizes, prev, pager, next, jumper"
									  :total="service_module_list.count"
									  @size-change="handleServiceSizeChange"
									  @current-change="handleServiceCurrentChange"
									  class="elegant-pagination"
									  :background="true"
									/>
								</div>
							</el-card>
				  		  </div>
				  	  </el-main>
				      </el-container>
				  </div>
			  </el-tab-pane>
			  
			  <el-tab-pane label="产品模块" name="second">
				  <div class="tab-content-wrapper">
				      <el-container class="tab-container">
						  <!-- 左侧树形结构 -->
						  <el-aside width="320px" class="tree-aside">
							  <el-card class="tree-card elegant-shadow">
								  <div class="tree-card-content">
									  <div class="tree-header">
										  <h3 class="tree-title">产品模块树</h3>
										  <el-tag size="small" type="info" effect="plain">层级导航</el-tag>
									  </div>
									  <el-input 
									    style='width: 240px;'
										v-model="filterText" 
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
											ref="treeRef"
											highlight-current
											node-key='id'
											:expand-on-click-node='false'
											@current-change='moduleSelect'
											:current-node-key='selectNode'
											:filter-node-method="filterNode"
											:data='moduleTree' 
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
								  <el-divider style='margin: 0px'></el-divider>
								  <div class="tree-footer">
									<div class="tree-actions">
										<el-button 
										  @click="expandAllNodes" 
										  type="primary" 
										  plain
										  size="small"
										  class="tree-action-btn"
										>
											<el-icon><Expand /></el-icon>全部展开
										</el-button>
										<el-button 
										  @click="collapseAllNodes" 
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
				  		  <div class="content-wrapper">
							  <!-- 搜索区域 -->
							  <el-card class="search-card elegant-shadow">
							  	<div class="search-header">
									<div class="header-title-section">
										<i class="icon-search"></i>
										<h3 class="search-title">产品模块筛选</h3>
										<el-tag size="small" type="info" effect="plain">精准查询</el-tag>
									</div>
									<div class="header-action-section">
										<el-button 
										  @click="reset" 
										  class="reset-btn"
										  size="small"
										>
											<el-icon><Refresh /></el-icon>重置
										</el-button>
										<el-button 
										  type="primary" 
										  @click="search" 
										  class="search-btn"
										  size="small"
										>
											<el-icon><Search /></el-icon>查询
										</el-button>
									</div>
							  	</div>
								
								<div class="search-body">
									<el-form 
									  :model="moduleSearch" 
									  class="search-form inline-form"
									  label-position="left"
									>
										<el-row :gutter='20'>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-module"></i>
														<span class="inline-label-text">模块名称</span>
													</div>
													<el-input 
													  v-model="moduleSearch.name" 
													  placeholder="请输入模块名称" 
													  clearable
													  class="select-inline"
													/>
												</el-form-item>
											</el-col>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-plant"></i>
														<span class="inline-label-text">产品名称</span>
													</div>
													<el-select 
													  v-model="moduleSearch.plant" 
													  placeholder="请选择所属产品" 
													  clearable
													  class="select-inline"
													>
														<el-option 
														  v-for="plant_obj in plant_list.results" 
														  :key="plant_obj.id"
														  :label='plant_obj.name' 
														  :value="plant_obj.id" 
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
													  v-model="moduleSearch.create_by" 
													  placeholder="请选择创建人" 
													  clearable 
													  filterable
													  class="select-inline"
													>
														<el-option 
														  v-for="user_obj in user_list" 
														  :key="user_obj.id"
														  :label='user_obj.username' 
														  :value="user_obj.id" 
														/>
													</el-select>
												</el-form-item>
											</el-col>
											<el-col :xs="24" :sm="12" :md="8" :lg="6">
												<el-form-item class="inline-form-item">
													<div class="inline-label-wrapper">
														<i class="icon-updater"></i>
														<span class="inline-label-text">更新人</span>
													</div>
													<el-select 
													  v-model="moduleSearch.update_by" 
													  placeholder="请选择更新人" 
													  clearable 
													  filterable
													  class="select-inline"
													>
														<el-option 
														  v-for="user_obj in user_list" 
														  :key="user_obj.id"
														  :label='user_obj.username' 
														  :value="user_obj.id" 
														/>
													</el-select>
												</el-form-item>
											</el-col>
										</el-row>
									</el-form>
								</div>
							  </el-card>
				  		   
				  		    <!-- 新增/编辑对话框 -->
				  		    <el-dialog 
							  v-model="editDialogVisible" 
							  :title="title" 
							  width='600'
							  class="elegant-dialog"
							  :close-on-click-modal="false"
							  @close="handleDialogClose('module')"
							>
				  		  	  <div class="dialog-content">
								  <el-form 
									:model="moduleSave" 
									label-position='top' 
									:disabled='moduleView' 
									:rules="moduleRules" 
									ref='moduleRef'
									class="dialog-form"
								  >
									<el-form-item  prop='name' class="dialog-form-item-full">
										<div class="dialog-label">
											<i class="icon-module-dialog"></i>
											模块名称
										</div>
										<el-input 
										  v-model="moduleSave.name" 
										  autocomplete="off" 
										  placeholder="请输入模块名称"
										  class="dialog-input-full"
										  :maxlength="50"
										  show-word-limit
										/>
									</el-form-item>
								  </el-form>
				  		  	  </div>
				  		  	  <template #footer>
				  		  		<div class="dialog-footer" v-if='!moduleView'>
				  		  		  <el-button @click="editDialogVisible = false" class="dialog-cancel-btn">取消</el-button>
				  		  		  <el-button 
									v-if='permission.has_add_permission || permission.has_edit_permission' 
									type="primary" 
									@click="save"
									class="dialog-confirm-btn"
								  >
									保存
								  </el-button>
				  		  		</div>
				  		  	  </template>
				  		    </el-dialog>
							
							<!-- 表格区域 -->
							<el-card class="table-card elegant-shadow">
								<div class="table-header">
									<div class="header-title-section">
										<div class="title-with-stats">
											<h3 class="table-title">产品模块列表</h3>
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
									</div>
									<div class="header-action-section">
										<el-button 
										  v-if='permission.has_add_permission' 
										  @click="addModule"  
										  type='primary'
										  class="add-btn"
										>
											<el-icon><Plus /></el-icon>新增模块
										</el-button>
									</div>
								</div>
								
								<div class="table-wrapper">
									<el-table 
									  :data="module_list.results" 
									  :max-height="'calc(100vh - 600px)'"
									  class='elegant-table'
									  :header-row-style="headerRowStyle"
									  @row-click="handleRowClick"
									>
										<el-table-column label="序号" width="70" type="index" align="center">
											<template #default="scope">
												<div class="index-cell">
													{{ scope.$index + 1 + (page_size_params.page - 1) * page_size_params.size }}
												</div>
											</template>
										</el-table-column>
										<el-table-column label="模块名称" prop="name" min-width="150" align="center">
											<template #default="scope">
												<div class="name-cell">
													<el-tag 
													  type="primary" 
													  effect="light"
													  class="module-badge"
													>
														<i class="icon-module-table"></i>
														{{ scope.row.name }}
													</el-tag>
												</div>
											</template>
										</el-table-column>
										<el-table-column label="产品名称" prop="plant_name" min-width="150" align="center">
											<template #default="scope">
												<el-tag type="success" effect="plain" class="plant-tag">
													{{ scope.row.plant_name }}
												</el-tag>
											</template>
										</el-table-column>
										<el-table-column label="创建人" prop="create_by_name" width="120" align="center"/>
										<el-table-column label="更新人" prop="update_by_name" width="120" align="center"/>
										<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center">
											<template #default="scope">
												<div class="time-cell">
													<i class="icon-time"></i>
													<span>{{ formatTime(scope.row.create_time) }}</span>
												</div>
											</template>
										</el-table-column>
										<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center">
											<template #default="scope">
												<div class="time-cell">
													<i class="icon-time"></i>
													<span>{{ formatTime(scope.row.update_time) }}</span>
												</div>
											</template>
										</el-table-column>
										<el-table-column align="center" :width='calcMinWidth' label="操作">
											<template #default="scope">
												<div class="action-buttons">
													<el-tooltip content="查看模块" placement="top" effect="dark">
														<el-button 
														  type="success" 
														  v-if="permission.has_read_permission" 
														  class="action-btn view-btn"
														  @click="viewModule(scope.row)"
														  circle
														>
															<el-icon><View /></el-icon>
														</el-button>
													</el-tooltip>
													<el-tooltip content="编辑模块" placement="top" effect="dark">
														<el-button 
														  type='warning' 
														  v-if="permission.has_edit_permission" 
														  class="action-btn edit-btn"
														  @click="editModule(scope.row)"
														  circle
														>
															<el-icon><EditPen /></el-icon>
														</el-button>
													</el-tooltip>
													<el-tooltip content="删除模块" placement="top" effect="dark">
														<el-button 
														  type="danger" 
														  v-if="permission.has_delete_permission" 
														  class="action-btn delete-btn"
														  @click="deleteModule(scope.row.id)"
														  circle
														>
															<el-icon><Delete /></el-icon>
														</el-button>
													</el-tooltip>
												</div>
											</template>
										</el-table-column>
									</el-table>
								</div>
								
								<!-- 分页 -->
								<div class="pagination-wrapper">
									<el-pagination
									  v-model:current-page="page_size_params.page"
									  v-model:page-size="page_size_params.size"
									  :page-sizes="[10, 20, 30, 50]"
									  :hide-on-single-page="false"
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
				  	  </el-main>
				      </el-container>
				  </div>
			  </el-tab-pane>
			</el-tabs>
		</el-card>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
	View, 
	Delete, 
	Edit, 
	Plus, 
	EditPen, 
	Search, 
	Refresh,
	Expand,
	Fold
} from '@element-plus/icons-vue'

export default{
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
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 48);
		}
	},
	data() {
		return {
			filterText: '',
			filterServiceText: '',
			moduleRules: {
				name: [{
					required: true,
					message: '模块名称不能为空',
					trigger: 'blur',
				}],
			},
			serviceModuleRules: {
				name: [{
					required: true,
					message: '模块名称不能为空',
					trigger: 'blur',
				}],
			},
			activeName: 'first',
			moduleView: false,
			serviceModuleView: false,
			moduleTree: [],
			serviceModuleTree: [],
			permission: {},
			moduleSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
				module_list: [],
				id: '',
			},
			user_list: [],
			serviceModuleSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
				module_list: [],
				id: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			module_list: [],
			service_module_list: [],
			plant_list: [],
			service_list: [],
			ViewVisible: false,
			currentNode: {},
			serviceCurrentNode: {},
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				parent: 0,
			},
			serviceModuleSave:{
				project: '',
				name: '',
				service: '',
				parent: 0,
			},
			role_names: [],
			treeProps: {
				label: 'name',
				children: 'children'
			}
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
			Search,
			Refresh,
			Expand,
			Fold
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleTabChange(tabName) {
			this.page_size_params.page = 1
			if (tabName === 'first') {
				this.getServiceModules()
			} else {
				this.getModules()
			}
		},
		handleCurrentChange(){
			this.getModules()
		},
		filterNode(value, data) {
		  if (!value) return true
		  return data?.name?.includes(value) || false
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
		expandAllNodes() {
			if (this.$refs.treeRef) {
				const allNodes = this.$refs.treeRef.store._getAllNodes();
				allNodes.forEach(node => {
					node.expanded = true;
				});
			}
		},
		collapseAllNodes() {
			if (this.$refs.treeRef) {
				const allNodes = this.$refs.treeRef.store._getAllNodes();
				allNodes.forEach(node => {
					node.expanded = false;
				});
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
		handleServiceCurrentChange(){
			this.getServiceModules()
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
		handleSizeChange(){
			this.getModules()
		},
		handleServiceSizeChange(){
			this.getServiceModules()
		},
		search(){
			this.getModules()
		},
		reset(){
			for(let key in this.moduleSearch){
				this.moduleSearch[key] = ''
			}
			this.moduleSearch.module_list = []
		},
		serviceSearch(){
			this.getServiceModules()
		},
		serviceReset(){
			for(let key in this.serviceModuleSearch){
				this.serviceModuleSearch[key] = ''
			}
			this.serviceModuleSearch.module_list = []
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
		getNodeIcon(data) {
			// 根据节点类型返回不同的图标
			if (data.id < 0) {
				return 'icon-folder'
			}
			return 'icon-module'
		},
		viewModule(row_data){
			this.isAdd = false
			this.moduleView = true
			this.title = '查看模块'
			this.getModule(row_data.id)
			this.editDialogVisible = true
			this.$nextTick(() => {
				this.$refs.moduleRef?.clearValidate()
			})
		},
		editModule(row_data){
			this.isAdd = false
			this.title = '编辑模块'
			this.moduleView = false
			this.editDialogVisible = true
			this.getModule(row_data.id)
			this.$nextTick(() => {
				this.$refs.moduleRef?.clearValidate()
			})
		},
		viewServiceModule(row_data){
			this.isAdd = false
			this.serviceModuleView = true
			this.title = '查看模块'
			this.getServiceModule(row_data.id)
			this.editDialogVisible = true
			this.$nextTick(() => {
				this.$refs.serviceModuleRef?.clearValidate()
			})
		},
		editServiceModule(row_data){
			this.isAdd = false
			this.title = '编辑模块'
			this.serviceModuleView = false
			this.editDialogVisible = true
			this.getServiceModule(row_data.id)
			this.$nextTick(() => {
				this.$refs.serviceModuleRef?.clearValidate()
			})
		},
		handleDialogClose(type) {
			if (type === 'serviceModule') {
				this.$refs.serviceModuleRef?.clearValidate()
			} else {
				this.$refs.moduleRef?.clearValidate()
			}
		},
		getAllIds(node) {
		  // 如果节点为空，返回空数组
		  if (!node) return [];
		  
		  // 初始化结果数组（包含当前节点ID）
		  const ids = [node.id];
		  
		  // 递归处理子节点
		  if (node.children && Array.isArray(node.children)) {
		    node.children.forEach(child => {
		      // 递归获取子节点的ID并合并到结果数组
		      ids.push(...this.getAllIds(child));
		    });
		  }
		  
		  return ids;
		},
		serviceChange({ node, checked, $event }){
			this.serviceCurrentNode = node
			this.serviceModuleSearch.module_list = this.getAllIds(node)
			this.getServiceModules()
		},
		moduleSelect(node, data, $event){
			this.moduleSearch.module_list = this.getAllIds(node)
			this.getModules(false)
		},
		moduleServiceSelect(node, data, $event){
			this.serviceModuleSearch.module_list = this.getAllIds(node)
			this.getServiceModules(false)
		},
		serviceCurrentChange(event){
			this.serviceCurrentNode = {...event.node}
		},
		addModule(){
			const node = this.$refs.treeRef.getCurrentNode()
			if (node === null){
				ElMessage({
				  type: 'error',
				  message: '请先选择左侧树节点',
				})
			}else{
				this.moduleSave = {}
				this.title = '新增模块'
				this.moduleView = false
				this.editDialogVisible = true
				this.isAdd = true
				this.$nextTick(() => {
					this.$refs.moduleRef?.resetFields()
				})
			}
		},
		addServiceModule(){
			const node = this.$refs.treeServiceRef.getCurrentNode()
			if (node === null){
				ElMessage({
				  type: 'error',
				  message: '请先选择左侧树节点',
				})
			}else{
				this.serviceModuleSave = {}
				this.title = '新增模块'
				this.serviceModuleView = false
				this.editDialogVisible = true
				this.isAdd = true
				this.$nextTick(() => {
					this.$refs.serviceModuleRef?.resetFields()
				})
			}
		},
		save(){
			if (this.isAdd){
				this.createModule()
			}else{
				this.updateModule()
			}
		},
		serviceSave(){
			if (this.isAdd){
				this.createServiceModule()
			}else{
				this.updateServiceModule()
			}
		},
		async createModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					const node = this.$refs.treeRef.getCurrentNode()
					if (node.id < 0){
						this.moduleSave.plant = -node.id
						this.moduleSave.parent = null
					}else{
						this.moduleSave.plant = node.plant_id
						this.moduleSave.parent = node.id
					}
					this.moduleSave.project = this.projectInfo.id
					try {
						const response = await this.$api.createModule(this.moduleSave)
						if(response.status === 201){
							this.editDialogVisible = false
							this.getModules()
							this.getAllPlantModule()
							ElMessage({
								message: "保存成功", 
								type: 'success',
								duration: 2000
							})
						}
					} catch (error) {
						console.error('创建模块失败:', error)
					}
				}
			})
		},
		async createServiceModule(){
			this.$refs['serviceModuleRef'].validate(async (valid, fields)=>{
				if (valid){
					const node = this.$refs.treeServiceRef.getCurrentNode()
					if (node.id < 0){
						this.serviceModuleSave.service = -node.id
						this.serviceModuleSave.parent = null
					}else{
						this.serviceModuleSave.service = node.service_id
						this.serviceModuleSave.parent = node.id
					}
					this.serviceModuleSave.project = this.projectInfo.id
					try {
						const response = await this.$api.createServiceModule(this.serviceModuleSave)
						if(response.status === 201){
							this.editDialogVisible = false
							this.getServiceModules()
							this.getAllServiceModule()
							ElMessage({
								message: "保存成功", 
								type: 'success',
								duration: 2000
							})
						}
					} catch (error) {
						console.error('创建服务模块失败:', error)
					}
				}
			})
		},
		async updateModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					this.moduleSave.project = this.projectInfo.id
					try {
						const response = await this.$api.updateModule(this.moduleSave.id, this.moduleSave)
						if(response.status === 200){
							this.editDialogVisible = false
							this.getModules()
							this.getAllPlantModule()
							ElMessage({
								message: "保存成功", 
								type: 'success',
								duration: 2000
							})
						}
					} catch (error) {
						console.error('更新模块失败:', error)
					}
				}
			})
		},
		async updateServiceModule(){
			this.$refs['serviceModuleRef'].validate(async (valid, fields)=>{
				if (valid){
					this.serviceModuleSave.project = this.projectInfo.id
					try {
						const response = await this.$api.updateServiceModule(this.serviceModuleSave.id, this.serviceModuleSave)
						if(response.status === 200){
							this.editDialogVisible = false
							this.getServiceModules()
							this.getAllServiceModule()
							ElMessage({
								message: "保存成功", 
								type: 'success',
								duration: 2000
							})
						}
					} catch (error) {
						console.error('更新服务模块失败:', error)
					}
				}
			})
		},
		async deleteModule(id){
			try {
				await ElMessageBox.confirm(
					'确定删除此模块？删除后数据将无法恢复。',
					'确认删除',
					{
					  confirmButtonText: '确认删除',
					  cancelButtonText: '取消',
					  type: 'warning',
					  confirmButtonClass: 'el-button--danger',
					  customClass: 'confirm-dialog'
					}
				)
				const response = await this.$api.deleteModule(id)
				if (response.status === 204){
					this.getModules()
					this.getAllPlantModule()
					ElMessage({
					  type: 'success',
					  message: '删除成功',
					})
				}
			} catch (error) {
				// 用户取消删除
			}
		},
		async deleteServiceModule(id){
			try {
				await ElMessageBox.confirm(
					'确定删除此模块？删除后数据将无法恢复。',
					'确认删除',
					{
					  confirmButtonText: '确认删除',
					  cancelButtonText: '取消',
					  type: 'warning',
					  confirmButtonClass: 'el-button--danger',
					  customClass: 'confirm-dialog'
					}
				)
				const response = await this.$api.deleteServiceModule(id)
				if (response.status === 204){
					this.getServiceModules()
					this.getAllServiceModule()
					ElMessage({
					  type: 'success',
					  message: '删除成功',
					})
				}
			} catch (error) {
				// 用户取消删除
			}
		},
		async getModule(id){
			try {
				const response = await this.$api.getModule(id)
				if (response.status === 200){
					this.moduleSave = {...response.data.result}
				}
			} catch (error) {
				console.error('获取模块详情失败:', error)
			}
		},
		async getServiceModule(id){
			try {
				const response = await this.$api.getServiceModule(id)
				if (response.status === 200){
					this.serviceModuleSave = {...response.data.result}
				}
			} catch (error) {
				console.error('获取服务模块详情失败:', error)
			}
		},
		async getPlants(){
			try {
				const response = await this.$api.getPlants({project: this.projectInfo.id})
				if (response.status === 200){
					this.plant_list = {...response.data}
				}
			} catch (error) {
				console.error('获取产品列表失败:', error)
			}
		},
		async getServices(){
			try {
				const response = await this.$api.getServices({project: this.projectInfo.id})
				if (response.status === 200){
					this.service_list = {...response.data}
				}
			} catch (error) {
				console.error('获取服务列表失败:', error)
			}
		},
		async getAllPlantModule(){
			try {
				const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
				if (response.status === 200){
					this.moduleTree = response.data.results
				}
			} catch (error) {
				console.error('获取产品模块树失败:', error)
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
		async getModules(){
			try {
				this.moduleSearch.project = this.projectInfo.id
				this.moduleSave.project = this.projectInfo.id
				this.moduleSearch.id = this.moduleSearch.module_list.join(',')
				const response = await this.$api.getModules(Object.assign(this.moduleSearch, this.page_size_params))
				if (response.status === 200){
					this.module_list = {...response.data}
				}
			} catch (error) {
				console.error('获取模块列表失败:', error)
			}
		},
		async getServiceModules(){
			try {
				this.serviceModuleSearch.project = this.projectInfo.id
				this.serviceModuleSave.project = this.projectInfo.id
				this.serviceModuleSearch.id = this.serviceModuleSearch.module_list.join(',')
				const response = await this.$api.getServiceModules(Object.assign(this.serviceModuleSearch, this.page_size_params))
				if (response.status === 200){
					this.service_module_list = {...response.data}
				}
			} catch (error) {
				console.error('获取服务模块列表失败:', error)
			}
		},
		checkPermission() {
			this.getRolePermission(this.pathPermission[this.$route.path]).then(res => {
				this.permission = { ...res.result }
			})
		}
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list') || '[]')
		this.checkPermission()
		this.getPlants()
		this.getServices()
		this.getModules()
		this.getServiceModules()
		this.getAllPlantModule()
		this.getAllServiceModule()
	}
}
</script>

<style scoped>
.module-management-container {
	width: 100%;
	background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
	padding: 16px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: 16px;
	min-height: calc(100vh - 75px);
	height: calc(100vh - 75px);
	max-height: calc(100vh - 75px);
	position: relative;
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

/* 主卡片 */
.main-card {
	background: white;
	border: none;
	border-radius: 16px;
	overflow: hidden;
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	height: 100%;
}

/* Tabs样式 */
.elegant-tabs {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	height: 100%;
}

:deep(.elegant-tabs .el-tabs__content) {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	padding: 0;
	overflow: hidden;
}

:deep(.elegant-tabs .el-tabs--border-card) {
	border: none;
	box-shadow: none;
	background: transparent;
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	height: 100%;
}

:deep(.elegant-tabs .el-tabs--border-card > .el-tabs__header) {
	background: white;
	border: none;
	border-radius: 12px 12px 0 0;
	padding: 0 20px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
	position: relative;
	z-index: 10;
	flex-shrink: 0;
}

:deep(.elegant-tabs .el-tabs__item) {
	padding: 0 24px;
	height: 48px;
	line-height: 48px;
	color: #64748b;
	font-weight: 500;
	transition: all 0.3s ease;
	position: relative;
}

:deep(.elegant-tabs .el-tabs__item:hover) {
	color: #3b82f6;
}

:deep(.elegant-tabs .el-tabs__item.is-active) {
	color: #3b82f6;
	font-weight: 600;
	background: linear-gradient(135deg, #f1f8ff 0%, #ebf5ff 100%);
}

:deep(.elegant-tabs .el-tabs__item.is-active::after) {
	content: '';
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 3px;
	background: linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%);
	border-radius: 3px 3px 0 0;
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
	padding: 16px;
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
	height: 100%;
}

.tree-card {
	background: white;
	border: none;
	border-radius: 16px;
	display: flex;
	flex-direction: column;
	min-height: 0;
	width: 100%;
	height: calc(100vh - 210px);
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
	max-height: calc(100vh - 290px)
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
	padding: 16px 20px;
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

/* 右侧内容区域 */
.content-main {
	padding: 0;
	display: flex;
	flex-direction: column;
	min-height: 0;
	flex: 1;
	width: calc(100% - 320px);
	box-sizing: border-box;
	height: 100%;
}

.content-wrapper {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 16px;
	min-height: 0;
	width: 100%;
	height: 100%;
	box-sizing: border-box;
}

/* 搜索卡片 */
.search-card {
	background: white;
	border: none;
	border-radius: 16px;
	width: 100%;
	flex-shrink: 0;
}

.search-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 16px 24px;
	border-bottom: 1px solid #f1f5f9;
	width: 100%;
	box-sizing: border-box;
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

.search-title {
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

.reset-btn:hover {
	background: #f8fafc;
	border-color: #cbd5e1;
	transform: translateY(-1px);
}

.reset-btn .el-icon {
	margin-right: 8px;
	font-size: 16px;
}
.reset-btn {
	padding: 10px 20px;
	border-radius: 10px;
	border: 1px solid #e2e8f0;
	background: white;
	height: 36px;
	color: #64748b;
	font-weight: 500;
	transition: all 0.3s ease;
	display: flex;
	align-items: center;
	justify-content: center;
}

.search-btn {
	padding: 10px 24px;
	height: 36px;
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


.search-body {
	padding: 20px 24px 0;
	width: 100%;
	box-sizing: border-box;
}

.search-form {
	margin-bottom: 0;
	width: 100%;
}

.inline-form-item {
	margin-bottom: 20px;
	display: flex;
	align-items: center;
	height: 56px;
	width: 100%;
}

.inline-label-wrapper {
	display: flex;
	align-items: center;
	gap: 8px;
	min-width: 100px;
	flex-shrink: 0;
}

.inline-label-text {
	font-size: 14px;
	font-weight: 500;
	color: #475569;
	white-space: nowrap;
}

.icon-module,
.icon-service,
.icon-plant,
.icon-creator,
.icon-updater {
	width: 16px;
	height: 16px;
	display: inline-block;
	background-size: contain;
	background-repeat: no-repeat;
	flex-shrink: 0;
}

.icon-module {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E");
}

.icon-service {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z'/%3E%3C/svg%3E");
}

.icon-plant {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z'/%3E%3C/svg%3E");
}

.icon-creator {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
}

.icon-updater {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E");
}

:deep(.input-inline .el-input__inner),
:deep(.select-inline .el-input__inner) {
	border-radius: 10px;
	border: 1px solid #e2e8f0;
	background: #f8fafc;
	padding: 0 15px;
	box-shadow: none;
	transition: all 0.3s ease;
	flex: 1;
	margin-left: 12px;
	height: 36px;
	line-height: 36px;
}

:deep(.input-inline .el-input__inner:hover),
:deep(.select-inline .el-input__inner:hover) {
	border-color: #cbd5e1;
	background: white;
}

:deep(.input-inline .el-input__inner:focus),
:deep(.select-inline .el-input__inner:focus) {
	border-color: #3b82f6;
	box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.select-inline {
	flex: 1;
	margin-left: 12px;
}

/* 表格卡片 */
.table-card {
	background: white;
	border: none;
	border-radius: 16px;
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
	max-height: calc(100vh - 430px);
	width: 100%;
}

.table-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20px 24px;
	border-bottom: 1px solid #f1f5f9;
	width: 100%;
	box-sizing: border-box;
	flex-shrink: 0;
}

.title-with-stats {
	display: flex;
	align-items: center;
	gap: 20px;
}

.table-title {
	margin: 0;
	font-size: 20px;
	font-weight: 700;
	color: #1a1a1a;
	position: relative;
	padding-left: 16px;
}

.table-title::before {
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
	padding: 8px 20px;
	border-radius: 8px;
	background: linear-gradient(135deg, #10b981 0%, #059669 100%);
	border: none;
	font-weight: 500;
	transition: all 0.3s ease;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
}

.add-btn:hover {
	transform: translateY(-2px);
	box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.add-btn .el-icon {
	font-size: 16px;
}

.table-wrapper {
	flex: 1;
	padding: 0 24px;
	min-height: 0;
	overflow-y: auto;
	overflow-x: hidden;
	width: 100%;
	box-sizing: border-box;
}

.elegant-table {
	width: 100%;
	border-collapse: separate;
	border-spacing: 0;
	background: transparent;
	border-radius: 12px;
	overflow: hidden;
}

:deep(.elegant-table .el-table__header-wrapper th) {
	background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
	font-weight: 600;
	color: #1a1a1a;
	border-bottom: 1px solid #e2e8f0;
	padding: 16px 0;
}

:deep(.elegant-table .el-table__header-wrapper .cell) {
	padding: 0 16px;
}

:deep(.elegant-table .el-table__body-wrapper .el-table__row) {
	transition: all 0.3s ease;
}

:deep(.elegant-table .el-table__body-wrapper .el-table__row:nth-child(even)) {
	background: #f8fafc;
}

:deep(.elegant-table .el-table__body-wrapper .el-table__row:hover) {
	background: #f1f8ff;
	transform: translateX(4px);
}

:deep(.elegant-table .el-table__body-wrapper .el-table__row.active-row) {
	background: #ebf5ff;
	position: relative;
}

:deep(.elegant-table .el-table__body-wrapper .el-table__row.active-row::before) {
	content: '';
	position: absolute;
	left: 0;
	top: 0;
	bottom: 0;
	width: 4px;
	background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
}

:deep(.elegant-table .el-table__body-wrapper td) {
	border-bottom: 1px solid #f1f5f9;
	padding: 16px 0;
	transition: all 0.3s ease;
}

:deep(.elegant-table .el-table__body-wrapper .cell) {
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

.name-cell {
	display: flex;
	align-items: center;
	justify-content: center;
}

.module-badge {
	padding: 6px 12px;
	border-radius: 20px;
	font-weight: 500;
	font-size: 13px;
	transition: all 0.3s ease;
	border-width: 2px;
	display: flex;
	align-items: center;
	gap: 6px;
}

.module-badge:hover {
	transform: translateY(-2px);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.icon-module-table {
	display: inline-block;
	width: 12px;
	height: 12px;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%233b82f6' d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.service-tag,
.plant-tag {
	padding: 4px 12px;
	border-radius: 16px;
	font-size: 12px;
	font-weight: 500;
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

.action-btn {
	width: 36px;
	height: 36px;
	border: none;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	position: relative;
	overflow: hidden;
	padding: 0;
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
	width: 100%;
	box-sizing: border-box;
}

.elegant-pagination {
	display: flex;
	justify-content: flex-end;
	visibility: visible !important;
	opacity: 1 !important;
	width: 100%;
}

:deep(.elegant-pagination .el-pagination) {
	display: flex;
	align-items: center;
	width: 100%;
}

:deep(.elegant-pagination .el-pagination__total) {
	color: #64748b;
	font-weight: 500;
	margin-right: 20px;
}

:deep(.elegant-pagination .el-pagination__sizes) {
	margin-right: 20px;
}

:deep(.elegant-pagination .el-pagination__sizes .el-input .el-input__inner) {
	border-radius: 8px;
	border: 1px solid #e2e8f0;
	background: white;
	box-shadow: none;
	height: 32px;
	line-height: 32px;
}

:deep(.elegant-pagination .el-pagination__sizes .el-input .el-input__inner:hover) {
	border-color: #cbd5e1;
}

:deep(.elegant-pagination .el-pager li) {
	border-radius: 8px;
	margin: 0 4px;
	border: 1px solid transparent;
	transition: all 0.3s ease;
	font-weight: 500;
	min-width: 36px;
	height: 36px;
	line-height: 36px;
}

:deep(.elegant-pagination .el-pager li:not(.disabled):hover) {
	color: #3b82f6;
	border-color: #3b82f6;
	background: white;
}

:deep(.elegant-pagination .el-pager li.active) {
	background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
	color: white;
	border-color: transparent;
}

:deep(.elegant-pagination .btn-prev),
:deep(.elegant-pagination .btn-next) {
	border-radius: 8px;
	border: 1px solid #e2e8f0;
	background: white;
	transition: all 0.3s ease;
	min-width: 36px;
	height: 36px;
	line-height: 36px;
}

:deep(.elegant-pagination .btn-prev:hover:not(.disabled)),
:deep(.elegant-pagination .btn-next:hover:not(.disabled)) {
	border-color: #3b82f6;
	color: #3b82f6;
}

:deep(.elegant-pagination .el-pagination__jump) {
	margin-left: 20px;
}

:deep(.elegant-pagination .el-pagination__jump .el-input .el-input__inner) {
	border-radius: 8px;
	border: 1px solid #e2e8f0;
	box-shadow: none;
	height: 32px;
	line-height: 32px;
}

:deep(.elegant-pagination .el-pagination__jump .el-input .el-input__inner:hover) {
	border-color: #cbd5e1;
}

/* 对话框样式 */
:deep(.elegant-dialog .el-dialog) {
	border-radius: 20px;
	overflow: hidden;
	background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
	box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

:deep(.elegant-dialog .el-dialog__header) {
	padding: 24px 24px 0;
	margin: 0;
}

:deep(.elegant-dialog .el-dialog__title) {
	font-size: 20px;
	font-weight: 700;
	color: #1a1a1a;
	display: flex;
	align-items: center;
	gap: 12px;
}

:deep(.elegant-dialog .el-dialog__title::before) {
	content: '';
	width: 4px;
	height: 24px;
	background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
	border-radius: 2px;
}

:deep(.elegant-dialog .el-dialog__body) {
	padding: 24px;
}

.dialog-content {
	padding: 0;
}

.dialog-form {
	margin: 0;
}

.dialog-form-item-full {
	margin-bottom: 20px;
	width: 100%;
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

.icon-module-dialog {
	width: 16px;
	height: 16px;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

:deep(.dialog-input-full .el-input__inner) {
	border-radius: 12px;
	border: 1px solid #e2e8f0;
	background: white;
	padding: 0 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
	transition: all 0.3s ease;
	width: 100%;
	height: 40px;
	line-height: 40px;
}

:deep(.dialog-input-full .el-input__inner:hover) {
	border-color: #cbd5e1;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

:deep(.dialog-input-full .el-input__inner:focus) {
	border-color: #3b82f6;
	box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

:deep(.dialog-input-full .el-input__count) {
	color: #94a3b8;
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
	.module-management-container {
		padding: 12px;
	}
	
	.tree-aside {
		width: 280px;
		padding-right: 12px;
	}
	
	.content-main {
		width: calc(100% - 280px);
	}
	
	.search-card .search-header,
	.search-card .search-body,
	.table-card .table-header,
	.table-card .table-wrapper,
	.table-card .pagination-wrapper {
		padding: 16px 20px;
	}
}

@media screen and (max-width: 768px) {
	.module-management-container {
		padding: 8px;
	}
	
	.tab-container {
		flex-direction: column;
		height: auto;
	}
	
	.tree-aside {
		width: 100%;
		padding-right: 0;
		padding-bottom: 16px;
		height: 400px;
	}
	
	.content-main {
		width: 100%;
		height: auto;
	}
	
	
	.search-header {
		flex-direction: column;
		gap: 16px;
		align-items: stretch;
	}
	
	.divider{ 
		margin: 0px;
	}
	
	.header-title-section,
	.header-action-section {
		justify-content: center;
	}
	
	.search-form .el-row .el-col {
		width: 100%;
		margin-bottom: 16px;
	}
	
	.table-header {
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
	
	:deep(.input-inline .el-input__inner),
	:deep(.select-inline .el-input__inner) {
		margin-left: 0;
		margin-top: 4px;
	}
	
	.select-inline {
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

.tree-card {
	animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-card {
	animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both;
}

.table-card {
	animation: slideInRight 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both;
}
</style>