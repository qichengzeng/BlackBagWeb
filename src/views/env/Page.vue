<template>
	<div class="page-management-container">
		<!-- 搜索筛选区域 -->
		<el-card class="filter-card elegant-shadow">
			<div class="filter-header">
				<div class="header-title-section">
					<i class="icon-search"></i>
					<h3 class="filter-title">页面筛选</h3>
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
				<el-form :model="pageSearch" class="filter-form">
					<el-row :gutter="24">
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-page-name"></i>
									<span>页面名称</span>
								</div>
								<el-input 
									v-model="pageSearch.name" 
									placeholder="请输入页面名称" 
									clearable
									class="input-elegant"
								/>
							</el-form-item>
						</el-col>
						
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-module"></i>
									<span>所属模块</span>
								</div>
								<el-cascader 
									:show-all-levels="false" 
									collapse-tags 
									v-model='pageSearch.module_list' 
									:options="plant_module_list" 
									:props="props" 
									clearable
									class="cascader-elegant"
								/>
							</el-form-item>
						</el-col>
						
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-creator"></i>
									<span>创建人</span>
								</div>
								<el-select 
									v-model="pageSearch.create_by" 
									placeholder="请选择创建人" 
									clearable 
									filterable
									class="select-elegant"
								>
									<el-option 
										v-for="user_obj in user_list" 
										:label='user_obj.username' 
										:value="user_obj.id"
										:key="user_obj.id"
									/>
								</el-select>
							</el-form-item>
						</el-col>
						
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-updater"></i>
									<span>更新人</span>
								</div>
								<el-select 
									v-model="pageSearch.update_by" 
									placeholder="请选择更新人" 
									clearable 
									filterable
									class="select-elegant"
								>
									<el-option 
										v-for="user_obj in user_list" 
										:label='user_obj.username' 
										:value="user_obj.id"
										:key="user_obj.id"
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
						<h3 class="content-title">页面列表</h3>
						<div class="stats-info">
							<div class="stat-item">
								<span class="stat-label">总计</span>
								<span class="stat-value">{{ page_list.count || 0 }}</span>
							</div>
							<div class="stat-item">
								<span class="stat-label">当前页</span>
								<span class="stat-value">{{ page_list.results ? page_list.results.length : 0 }}</span>
							</div>
						</div>
					</div>
					<el-button 
						v-if='permission.has_add_permission' 
						@click="addPage" 
						type="primary" 
						class="add-btn"
					>
						<el-icon><Plus /></el-icon>新增页面
					</el-button>
				</div>
			</div>

			<!-- 数据表格 -->
			<div class="table-wrapper">
				<el-table 
					:data="page_list.results" 
					:max-height='550'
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
						label="页面名称" 
						prop="name" 
						min-width="150" 
						align="center"
						class-name="page-name-column"
					/>
					
					<el-table-column 
						label="页面地址/Activity" 
						prop="url" 
						min-width="200" 
						align="center"
						class-name="page-url-column"
					>
						<template #default="scope">
							<div class="page-url-cell">
								<el-tooltip 
									effect="dark" 
									:content="scope.row.url" 
									placement="top-start"
								>
									<div class="page-url-text">
										{{ scope.row.url && scope.row.url.length > 30 ? scope.row.url.slice(0, 30) + '...' : scope.row.url }}
									</div>
								</el-tooltip>
							</div>
						</template>
					</el-table-column>
					
					<el-table-column 
						label="模块名称" 
						prop="module_name" 
						min-width="120" 
						align="center"
						class-name="module-column"
					/>
					
					<el-table-column 
						label="产品名称" 
						prop="plant_name" 
						min-width="120" 
						align="center"
						class-name="plant-column"
					/>
					
					<el-table-column 
						label="创建人" 
						prop="create_by_name" 
						width="150" 
						align="center"
						class-name="creator-column"
					/>
					
					<el-table-column 
						label="更新人" 
						prop="update_by_name" 
						width="150" 
						align="center"
						class-name="updater-column"
					/>
					
					<el-table-column 
						label="创建时间" 
						prop="create_time" 
						sortable 
						width="180" 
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
						width="180" 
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
						:width='calcMinWidth' 
						label="操作"
						class-name="action-column"
					>
						<template #default="scope">
							<div class="action-buttons">
								<el-tooltip 
									content="查看页面" 
									placement="top" 
									effect="dark"
								>
									<el-button 
										type='success' 
										v-if="permission.has_read_permission" 
										:icon="View" 
										@click="viewPage(scope.row)" 
										class="action-btn view-btn"
									></el-button>
								</el-tooltip>
								
								<el-tooltip 
									content="编辑页面" 
									placement="top" 
									effect="dark"
								>
									<el-button 
										type='warning' 
										v-if="permission.has_edit_permission" 
										:icon="EditPen" 
										@click="editPage(scope.row)" 
										class="action-btn edit-btn"
									></el-button>
								</el-tooltip>
								
								<el-tooltip 
									content="删除页面" 
									placement="top" 
									effect="dark"
								>
									<el-button 
										type="danger" 
										v-if="permission.has_delete_permission" 
										:icon="Delete" 
										@click="deletePage(scope.row.id)" 
										class="action-btn delete-btn"
									></el-button>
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
					:total="page_list.count"
					@size-change="handleSizeChange"
					@current-change="handleCurrentChange"
					class="elegant-pagination"
					:background="true"
				/>
			</div>
		</el-card>
		
		<!-- 页面编辑对话框 -->
		<el-dialog 
			v-model="editDialogVisible" 
			:title="title" 
			width="500"
			class="elegant-dialog"
		>
			<el-form 
				:model="PageSave" 
				label-position='top' 
				:disabled='pageView' 
				:rules="pageRules" 
				ref='pageRef'
				class="dialog-form"
			>
				<el-form-item  prop='name'>
					<label class="dialog-label">
						<i class="icon-page-dialog"></i>
						页面名称
					</label>
					<el-input 
						v-model="PageSave.name" 
						autocomplete="off" 
						placeholder="请输入页面名称"
						class="dialog-input"
					/>
				</el-form-item>
				
				<el-form-item  prop='url'>
					<label class="dialog-label">
						<i class="icon-url-dialog"></i>
						页面地址/Activity
					</label>
					<el-input 
						v-model="PageSave.url" 
						autocomplete="off" 
						placeholder="请输入页面地址或Activity"
						class="dialog-input"
					/>
				</el-form-item>
				
				<el-form-item  prop='module'>
					<label class="dialog-label">
						<i class="icon-module-dialog"></i>
						所属模块
					</label>
					<el-cascader 
						collapse-tags  
						v-model='PageSave.module' 
						:options="plant_module_list" 
						:props="editProps" 
						clearable 
						class="dialog-cascader"
						placeholder="请选择所属模块"
					/>
				</el-form-item>
			</el-form>
			
			<template #footer>
				<span class="dialog-footer" v-if='!pageView'>
					<el-button @click="editDialogVisible = false" class="dialog-cancel-btn">取消</el-button>
					<el-button 
						type="primary" 
						@click="save" 
						v-if='permission.has_add_permission || permission.has_edit_permission'
						class="dialog-confirm-btn"
					>
						保存
					</el-button>
				</span>
			</template>
		</el-dialog>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Plus, EditPen, Refresh, Search } from '@element-plus/icons-vue'

export default{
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
			pageView: false,
			props: {
				multiple: true,
				emitPath: true,
				value: 'id',
				label: 'name',
			},
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			permission: {},
			pageSearch:{
				name: '',
				project: '',
				module: '',
				module_list: [],
				update_by: '',
				create_by: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增页面',
			isAdd: true,
			editDialogVisible: false,
			page_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			PageSave:{
				project: '',
				url: '',
				name: '',
				module: '',
			},
			pageRules: {
				name: [{
					required: true,
					message: '页面名称不能为空',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '页面地址不能为空',
					trigger: 'blur',
				}],
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Delete,
			Plus,
			View,
			EditPen,
			Refresh,
			Search
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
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
			this.getPages()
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
			this.page_size_params.page = 1
			this.getPages()
		},
		search(){
			this.page_size_params.page = 1
			this.getPages()
		},
		reset(){
			for(let key in this.pageSearch){
				if(key === 'module_list'){
					this.pageSearch[key] = []
				}else{
					this.pageSearch[key] = ''
				}
			}
			this.page_size_params.page = 1
			this.getPages()
		},
		viewPage(row_data){
			this.isAdd = false
			this.title = '查看页面'
			this.pageView = true
			this.getPage(row_data.id)
			this.editDialogVisible = true
		},
		editPage(row_data){
			this.isAdd = false
			this.pageView = false
			this.title = '编辑页面'
			this.getPage(row_data.id)
			this.editDialogVisible = true
			this.$refs.pageRef.resetFields();
		},
		addPage(){
			this.PageSave = {}
			this.pageView = false
			this.title = '新增页面'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.pageRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createPage()
			}else{
				this.updatePage()
			}
		},
		async createPage(){
			if(this.PageSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pageRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PageSave.project = this.projectInfo.id
					const response = await this.$api.createPage(this.PageSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getPages()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updatePage(){
			if(this.PageSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pageRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PageSave.project = this.projectInfo.id
					const response = await this.$api.updatePage(this.PageSave.id, this.PageSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getPages()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deletePage(id){
			ElMessageBox.confirm(
			    '确定删除此页面？删除后数据将无法恢复。',
			    '确认删除',
			    {
			      confirmButtonText: '确认删除',
			      cancelButtonText: '取消',
			      type: 'warning',
			      confirmButtonClass: 'el-button--danger',
			      customClass: 'confirm-dialog'
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePage(id)
				  if (response.status === 204){
					  this.getPages()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getPage(id){
			const response = await this.$api.getPage(id)
			if (response.status === 200){
				this.PageSave = {...response.data.result}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getPages(){
			this.pageSearch.project = this.projectInfo.id
			this.PageSave.project = this.projectInfo.id
			this.pageSearch.module = this.pageSearch.module_list.join(',')
			const response = await this.$api.getPages(Object.assign(this.pageSearch, this.page_size_params))
			if (response.status === 200){
				this.page_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list = JSON.parse(localStorage.getItem('user_list')) || []
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getPages()
		
	}
}
</script>

<style scoped>
.page-management-container {
	width: 100%;
	background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
	padding: 15px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: 20px;
	min-height: calc(100vh - 75px);
	max-height: calc(100vh - 75px);
	height: calc(100vh - 75px);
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

.filter-form {
	margin-bottom: 0;
}

/* 水平布局的表单项 */
.form-item-horizontal {
	display: flex;
	align-items: center;
	margin-bottom: 0;
	width: 100%;
	height: 100%;
}

.horizontal-label {
	display: flex;
	align-items: center;
	gap: 8px;
	font-size: 14px;
	font-weight: 500;
	color: #475569;
	min-width: 80px;
	margin-right: 12px;
	flex-shrink: 0;
}

.icon-page-name,
.icon-module,
.icon-creator,
.icon-updater {
	width: 16px;
	height: 16px;
	display: inline-block;
	background-size: contain;
	background-repeat: no-repeat;
}

.icon-page-name {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M4 6h16v2H4zm0 4h16v2H4zm0 4h10v2H4z'/%3E%3C/svg%3E");
}

.icon-module {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M4 6h16v2H4zm0 4h16v2H4zm0 4h10v2H4z'/%3E%3C/svg%3E");
}

.icon-creator {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E");
}

.icon-updater {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E");
}

/* 输入框和下拉框样式 */
.input-elegant, .select-elegant {
	flex: 1;
	min-width: 0;
}

.input-elegant >>> .el-input__inner,
.select-elegant >>> .el-input__inner {
	border-radius: 10px;
	border: 1px solid #e2e8f0;
	background: #f8fafc;
	padding: 0 15px;
	box-shadow: none;
	transition: all 0.3s ease;
	height: 40px;
	line-height: 40px;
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

/* 级联选择器样式 */
.cascader-elegant {
	flex: 1;
	min-width: 0;
}

.cascader-elegant >>> .el-input__inner {
	border-radius: 10px;
	border: 1px solid #e2e8f0;
	background: #f8fafc;
	padding: 0 15px;
	box-shadow: none;
	transition: all 0.3s ease;
	height: 40px;
	line-height: 40px;
}

.cascader-elegant >>> .el-input__inner:hover {
	border-color: #cbd5e1;
	background: white;
}

.cascader-elegant >>> .el-input__inner:focus {
	border-color: #3b82f6;
	box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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

/* 序号单元格 */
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

/* 页面地址单元格 */
.page-url-cell {
	display: flex;
	align-items: center;
	justify-content: center;
}

.page-url-text {
	font-weight: 500;
	color: #1a1a1a;
	line-height: 1.4;
}

/* 时间单元格 */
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

/* 操作按钮 */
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
	border-radius: 16px;
	overflow: hidden;
	box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.elegant-dialog >>> .el-dialog__header {
	padding: 24px;
	margin: 0;
	border-bottom: 1px solid #f1f5f9;
	background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
}

.elegant-dialog >>> .el-dialog__title {
	font-size: 20px;
	font-weight: 700;
	color: #1a1a1a;
	position: relative;
	padding-left: 16px;
}

.elegant-dialog >>> .el-dialog__title::before {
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

.elegant-dialog >>> .el-dialog__body {
	padding: 24px;
}

.dialog-form {
	margin: 0;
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

.icon-page-dialog {
	width: 16px;
	height: 16px;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M4 6h16v2H4zm0 4h16v2H4zm0 4h10v2H4z'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.icon-url-dialog {
	width: 16px;
	height: 16px;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M11 17h2v-6h-2v6zm1-15C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM11 9h2V7h-2v2z'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.icon-module-dialog {
	width: 16px;
	height: 16px;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M4 6h16v2H4zm0 4h16v2H4zm0 4h10v2H4z'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.dialog-input >>> .el-input__inner {
	border-radius: 12px;
	border: 1px solid #e2e8f0;
	background: white;
	padding: 0 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
	transition: all 0.3s ease;
	height: 40px;
	line-height: 40px;
}

.dialog-input >>> .el-input__inner:hover {
	border-color: #cbd5e1;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dialog-input >>> .el-input__inner:focus {
	border-color: #3b82f6;
	box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dialog-cascader {
	width: 100%;
}

.dialog-cascader >>> .el-input__inner {
	border-radius: 12px;
	border: 1px solid #e2e8f0;
	background: white;
	padding: 0 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
	transition: all 0.3s ease;
	height: 40px;
	line-height: 40px;
}

.dialog-cascader >>> .el-input__inner:hover {
	border-color: #cbd5e1;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dialog-cascader >>> .el-input__inner:focus {
	border-color: #3b82f6;
	box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.elegant-dialog >>> .el-dialog__footer {
	padding: 16px 24px;
	border-top: 1px solid #f1f5f9;
	background: white;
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
	.page-management-container {
		padding: 16px;
	}
	
	.filter-card .filter-header,
	.filter-card .filter-form-wrapper,
	.content-card .content-header,
	.content-card .table-wrapper {
		padding: 16px 20px;
	}
}

@media screen and (max-width: 768px) {
	.page-management-container {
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
	
	/* 在移动端将水平布局改回垂直布局 */
	.form-item-horizontal {
		flex-direction: column;
		align-items: flex-start;
	}
	
	.horizontal-label {
		width: 100%;
		margin-right: 0;
		margin-bottom: 8px;
	}
	
	.input-elegant, .select-elegant, .cascader-elegant {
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
</style>