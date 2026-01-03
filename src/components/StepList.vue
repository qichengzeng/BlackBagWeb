<template>
	<div class="step-container">
		<!-- 搜索筛选区域 -->
		<el-card class="filter-card elegant-shadow">
			<div class="filter-header">
				<div class="header-title-section">
					<i class="icon-search"></i>
					<h3 class="filter-title">步骤筛选</h3>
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
				<el-form :model="stepSearch" class="filter-form">
					<el-row :gutter="24">
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-step-type"></i>
									<span>步骤类型</span>
								</div>
								<el-select 
									v-model="stepSearch.type" 
									clearable 
									placeholder="请选择步骤类型" 
									
									class="select"
									size='large'
									popper-class='select-dropdown-rounded'
								>
									<el-option 
										v-for="(value, key) in StepType" 
										:label="key" 
										:value="value"
										:key="value"
									></el-option>
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :xs="24" :sm="12" :md="8" :lg="6">
							<el-form-item class="form-item-horizontal">
								<div class="horizontal-label">
									<i class="icon-step-name"></i>
									<span>步骤名称</span>
								</div>
								<el-input 
									v-model="stepSearch.desc" 
									placeholder="请输入步骤名称" 
									clearable
									class="input"
									size='large'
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
									v-model="stepSearch.create_by" 
									placeholder="请选择创建人" 
									
									clearable 
									filterable
									:placement='top'
									class="select"
									size='large'
									popper-class='select-dropdown-rounded'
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
									v-model="stepSearch.update_by" 
									placeholder="请选择更新人" 
									clearable 
									filterable 
									
									class="select"
									size='large'
									popper-class='select-dropdown-rounded'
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
						<h3 class="content-title">步骤列表</h3>
						<div class="stats-info">
							<div class="stat-item">
								<span class="stat-label">总计</span>
								<span class="stat-value">{{ step_list.count || 0 }}</span>
							</div>
							<div class="stat-item">
								<span class="stat-label">当前页</span>
								<span class="stat-value">{{ step_list.results ? step_list.results.length : 0 }}</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- 数据表格 -->
			<div class="table-wrapper">
				<el-table 
					:data="step_list.results" 
					:max-height="'calc(100vh - 460px)'" 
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
						label="步骤名称" 
						prop="desc" 
						min-width="300" 
						align="center"
						class-name="step-name-column"
					>
						<template #default='scope'>
							<div class="step-name-cell">
								<el-tooltip 
									effect="dark" 
									:content="scope.row.desc" 
									placement="top-start"
								>
									<div class="step-desc">
										{{ scope.row.desc.length <= 25 ? scope.row.desc : scope.row.desc.slice(0, 25) + '...' }}
									</div>
								</el-tooltip>
							</div>
						</template>
					</el-table-column>
					
					<el-table-column 
						label="步骤类型" 
						min-width="220" 
						align="left" 
						header-align="center"
						class-name="step-type-column"
					>
						<template #default="scope">
							<div class="step-type-tags">
								<!-- Request 类型 -->
								<template v-if='scope.row.type === 5'>
									<el-tag 
										color='#3498DB' 
										effect='dark' 
										class="step-tag"
									>
										Request
									</el-tag>
									<el-tag 
										color='#3498DB' 
										effect='dark' 
										class="step-tag"
									>
										{{ scope.row.api_method }}
									</el-tag>
									<el-tag 
										effect='dark' 
										color='#3498DB' 
										@click='jumpApi(scope.row.keyword)' 
										class="step-tag clickable"
									>
										关联接口-{{ scope.row.keyword }}
									</el-tag>
								</template>
								
								<!-- Selenium 类型 -->
								<template v-if='scope.row.type === 2'>
									<el-tag 
										color="#2ECC71" 
										effect='dark'
										class="step-tag"
									>
										Selenium
									</el-tag>
									<el-tag 
										color="#2ECC71" 
										effect='dark'
										class="step-tag"
									>
										{{ scope.row.keyword }}
									</el-tag>
								</template>
								
								<!-- PythonScript 类型 -->
								<el-tag 
									v-if='scope.row.type === 4' 
									color="#9B59B6" 
									effect='dark'
									class="step-tag"
								>
									PythonScript
								</el-tag>
								
								<!-- ComStep 类型 -->
								<el-tag 
									v-if='scope.row.type === 3' 
									color="#E67E22" 
									effect='dark'
									class="step-tag"
								>
									ComStep
								</el-tag>
								
								<!-- Appium 类型 -->
								<template v-if='scope.row.type === 7'>
									<el-tag 
										color="#009688" 
										effect='dark'
										class="step-tag"
									>
										Appium
									</el-tag>
									<el-tag 
										color="#009688" 
										effect='dark'
										class="step-tag"
									>
										{{ scope.row.keyword }}
									</el-tag>
								</template>
								
								<!-- SQL 类型 -->
								<template v-if='scope.row.type === 8'>
									<el-tag 
										color="#F1C40F" 
										effect='dark'
										class="step-tag"
									>
										SQL
									</el-tag>
									<el-tag 
										color="#F1C40F" 
										effect='dark'
										class="step-tag"
									>
										{{ scope.row.keyword }}
									</el-tag>
								</template>
								
								<!-- Control 类型 -->
								<el-tag 
									v-if='scope.row.type === 9 && scope.row.keyword === "1"' 
									color="#1ABC9C" 
									effect='dark'
									class="step-tag"
								>
									IF条件控制器
								</el-tag>
								<el-tag 
									v-if='scope.row.type === 9 && scope.row.keyword === "2"' 
									color="#1ABC9C " 
									effect="dark"
									class="step-tag"
								>
									FOR循环控制器
								</el-tag>
								<el-tag 
									v-if='scope.row.type === 9 && scope.row.keyword === "3"' 
									color="#1ABC9C " 
									effect="dark"
									class="step-tag"
								>
									WHILE控制器
								</el-tag>
								<el-tag 
									v-if='scope.row.type === 9 && scope.row.keyword === "4"' 
									color="#1ABC9C " 
									effect="dark"
									class="step-tag"
								>
									事务控制器
								</el-tag>
								<el-tag 
									v-if='scope.row.type === 9 && scope.row.keyword === "5"' 
									color="#1ABC9C " 
									effect="dark"
									class="step-tag"
								>
									等待时间控制器
								</el-tag>
							</div>
						</template>
					</el-table-column>
					
					<el-table-column 
						label="关联用例个数" 
						prop="case_num" 
						width="120" 
						align="center"
						class-name="case-count-column"
					>
						<template #default="scope">
							<div class="case-count-cell">
								<el-tooltip  
									placement="bottom" 
									effect='light'
									:disabled="!scope.row.case_info || scope.row.case_info.length === 0"
								>
									<template #content>
										<div class="case-tooltip-content">
											<div 
												v-for='(case_obj, index) in scope.row.case_info'
												:key="case_obj.id"
												class="case-item"
											>
												<el-link 
													type="primary" 
													@click='jumpCase(case_obj.id)'
													class="case-link"
												>
													{{ index + 1 }}. &nbsp; {{ case_obj.name }}
												</el-link>
											</div>
										</div>
									</template>
									<div class="case-count">
										<span class="case-count-number">{{ scope.row.case_num || 0 }}</span>
									</div>
								</el-tooltip>
							</div>
						</template>
					</el-table-column>
					
					<el-table-column 
						label="创建人" 
						prop="create_by_name" 
						min-width="100" 
						align="center"
						class-name="creator-column"
					/>
					
					<el-table-column 
						label="更新人" 
						prop="update_by_name" 
						min-width="100" 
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
						width="80" 
						v-if="isCanChoose === true" 
						label="操作" 
						fixed="right"
						class-name="action-column"
					>
						<template #default="scope">
							<div class="action-buttons">
								<el-tooltip 
									content="选择" 
									placement="top" 
									effect="dark"
								>
									<el-button 
										type='primary' 
										v-if="isCanChoose === true && is_com === false" 
										:icon="Pointer" 
										size="large" 
										circle
										@click="chooseStepData(scope.row)" 
										class="action-btn choose-btn"
									></el-button>
								</el-tooltip>
								<el-tooltip 
									content="选择" 
									placement="top" 
									effect="dark"
								>
									<el-button 
										type='primary' 
										v-if="isCanChoose === true && is_com === true" 
										:icon="Pointer" 
										size="large" 
										circle
										@click="chooseComStepData(scope.row)" 
										class="action-btn choose-btn"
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
					:total="step_list.count"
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
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Pointer, Plus, EditPen, Refresh, Search } from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseStepVisible: {
			get(){
				return this.chooseStepVisible
			},
			set(value){
				this.$emit('update:chooseStepVisible', value)
			}
		},
		chooseComStepVisible: {
			get(){
				return this.chooseComStepVisible
			},
			set(value){
				this.$emit('update:chooseComStepVisible', value)
			}
		},
	},
	emits: ['update:chooseStepVisible', 'setStepData', 'update:chooseComStepVisible', 'setComStepData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'is_com': {
			type: Boolean,
			default: false,
		}
	},
	data() {
		return {
			permission: {},
			stepSearch:{
				desc: '',
				type: '',
				create_by: '',
				update_by: '',
			},
			user_list: [],
			StepType:{
				Request: 5,                  
				Selenium: 2,                  
				UserCustomizeScript: 4,
				Appium: 7,
				SQL: 8,
				Control: 9
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			step_list: [],
			role_names: [],
		}
	},
	setup() {
		return {
			Pointer,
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
		jumpCase(case_id){
			this.$router.push({path: '/test/caseEdit', query: {id: case_id}})
		},
		jumpApi(api_id){
			this.$router.push({path: '/interface/api', query: {apiId: api_id, autoView: 'true', }})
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
		handleCurrentChange(){
			this.getSteps()
		},
		handleSizeChange(){
			this.page_size_params.page = 1
			this.getSteps()
		},
		search(){
			this.page_size_params.page = 1
			this.getSteps()
		},
		reset(){
			for(let key in this.stepSearch){
				this.stepSearch[key] = ''
			}
			this.page_size_params.page = 1
			this.getSteps()
		},
		editStep(row_data){
			this.$router.push({path: '/test/stepEdit', query: {id: row_data.id}})
		},
		chooseStepData(data){
			this.$emit('update:chooseStepVisible', false)
			this.$emit('setStepData', data)
		},
		chooseComStepData(data){
			this.$emit('update:chooseComStepVisible', false)
			this.$emit('setComStepData', data)
		},
		async getSteps(){
			this.stepSearch.project = this.projectInfo.id
			const data = Object.assign(this.stepSearch, this.page_size_params)
			const response = await this.$api.getSteps(data)
			if (response.status === 200){
				this.step_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list = JSON.parse(localStorage.getItem('user_list')) || []
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getSteps()
	}
}
</script>

<style scoped>
.step-container {
	width: 100%;
	background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
	padding: 20px 15px 15px 15px;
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
	margin-bottom: 0;
	  display: flex;
	  flex-direction: row;
	  align-items: center;
	  height: 40px;
	}
	
.form-item-horizontal :deep(.el-form-item__content) {
	  display: flex !important;
	  flex-direction: row !important;
	  align-items: center !important;
	  flex-wrap: nowrap !important;
	  margin-left: 0 !important;
	  width: 100%;
}

.horizontal-label {
	display: flex;
	  align-items: center;
	  gap: 6px;
	  font-size: 14px;
	  font-weight: 500;
	  color: #475569;
	  min-width: 50px;
	  margin-right: 10px;
	  flex-shrink: 0;
	  white-space: nowrap;
}

.icon-step-type,
.icon-step-name,
.icon-creator,
.icon-updater {
	width: 16px;
	height: 16px;
	display: inline-block;
	background-size: contain;
	background-repeat: no-repeat;
}

.icon-step-type {
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23475569' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E");
}

.icon-step-name {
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

/* 步骤名称单元格 */
.step-name-cell {
	display: flex;
	align-items: center;
	justify-content: center;
}

.step-desc {
	font-weight: 500;
	color: #1a1a1a;
	line-height: 1.4;
}

/* 步骤类型标签 */
.step-type-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	align-items: center;
}

.step-tag {
	border: none;
	font-weight: 500;
	padding: 4px 10px;
	border-radius: 20px;
	cursor: default;
	user-select: none;
}

.step-tag.clickable {
	cursor: pointer;
	transition: all 0.3s ease;
}

.step-tag.clickable:hover {
	opacity: 0.9;
	transform: translateY(-1px);
}

/* 关联用例个数单元格 */
.case-count-cell {
	display: flex;
	align-items: center;
	justify-content: center;
}

.case-count {
	display: flex;
	align-items: center;
	justify-content: center;
}

.case-count-number {
	font-weight: 600;
	color: #3b82f6;
	cursor: pointer;
	transition: all 0.3s ease;
	padding: 4px 8px;
	border-radius: 6px;
	background: rgba(59, 130, 246, 0.1);
}

.case-count-number:hover {
	background: rgba(59, 130, 246, 0.2);
	transform: scale(1.05);
}

.case-tooltip-content {
	max-height: 300px;
	overflow-y: auto;
	padding: 8px;
}

.case-item {
	margin-bottom: 8px;
	padding: 4px 0;
	border-bottom: 1px solid #f1f5f9;
}

.case-item:last-child {
	margin-bottom: 0;
	border-bottom: none;
}

.case-link {
	font-size: 13px;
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

.action-btn.choose-btn {
	background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.action-btn.choose-btn:hover {
	box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.action-btn:active {
	transform: translateY(0) scale(0.95);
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

/* 响应式设计 */
@media screen and (max-width: 1200px) {
	.step-container {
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
	.step-container {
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
	
	.input-elegant, .select-elegant {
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