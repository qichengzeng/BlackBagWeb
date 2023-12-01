<template>
	<div class="common-layout" style="width: 100%;">
		<el-container>
		      <el-header class='header' style="margin: 10px 20px; background-color: white; padding-top: 15px">
				<el-form :inline="true" :model="testCaseSerarch" label-width="70px" style="min-width: 1200px;"> 
				  <el-form-item label="用例名称">
					<el-input v-model="testCaseSerarch.title" placeholder="请输入用例名称" clearable/>
				  </el-form-item>
				  <el-form-item label="接口名称">
					<el-select
							v-model="testCaseSerarch.interface"
							placeholder="请选择"
							filterable
							clearable
							@focus='getInterfaces'
						  >
							<el-option v-for="interfaceObj in interfaces.results" :label='interfaceObj.name' :value="interfaceObj.id" />
					</el-select>
				  </el-form-item>
				  <el-form-item label="接口地址">
					  <el-select
					  		v-model="testCaseSerarch.interface"
					  		placeholder="请选择"
							filterable
					  		clearable
							@focus='getInterfaces'
					  	  >
					  		<el-option v-for="interfaceObj in interfaces.results" :label='interfaceObj.url' :value="interfaceObj.id" />
					  </el-select>
				  </el-form-item>
				  <el-form-item>
					<el-button type="primary" @click="reset">重置</el-button>
					<el-button type="primary" @click="search">搜索</el-button>
				  </el-form-item>
				</el-form>
			  </el-header>
		      <el-main style="background-color: white; margin: 0 20px 20px 20px;">
				<el-dialog v-model="ViewVisible" title="添加项目">
				    <BodyEdit readOnly='true' v-model='testCase.headers'></BodyEdit>
				</el-dialog>
				<el-table :data="testCases.results" style="width: 100%; height: calc(100vh - 282px);">
					<el-table-column label="序号" width="70" type="index"/>
					<el-table-column label="用例名称" prop="title" min-width="100"/>
					<el-table-column label="接口名称" prop="interface.name" min-width="100"/>
					<el-table-column label="接口地址" prop="interface.url" min-width="100"/>
					<el-table-column v-for="obj in [{label: '请求头', key: 'headers'}, {label: '请求信息', key: 'request'}, {label: '前置脚本', key: 'setup_script'}, {label: '后置脚本', key: 'teardown_script'}]" :label="obj.label" min-width="100" align="center">
						<template #default="scope">
						  <el-tooltip placement="top-start" :content='scope.row[obj.key]' effect="light">
							  <el-icon style="vertical-align: middle;" color="#409eff" @click=''><View /></el-icon>
						  </el-tooltip>
						</template>
					</el-table-column>
					<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
					<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
					<el-table-column align="center" min-width="180">
						<template #header>
						<el-button type='primary' @click="this.$router.push({name: 'testCreate'})">新增</el-button>
						</template>
						<template #default="scope">
						  <el-button :icon="Edit" size="small" type='primary' @click="editTestCase(scope.row)">编辑</el-button
						  >
						  <el-button
						    @click="deleteTestCase(scope.row.id)"
							size="small"
							type="danger"
						  :icon="Delete"
							>删除</el-button
						  >
						</template>
					</el-table-column>
				</el-table>
				<div style="float: right; padding-top: 10px;">
					<el-pagination
					  v-model:current-page="page_size_params.page"
					  v-model:page-size="page_size_params.size"
					  :page-sizes="[10, 20, 30, 50]"
					  :small="small"
					  :disabled="disabled"
					  :background="background"
					  :hide-on-single-page="false"
					  layout="total, sizes, prev, pager, next, jumper"
					  :total="testCases.count"
					  @size-change="handleSizeChange"
					  @current-change="handleCurrentChange"
					/>
				</div>
				
			</el-main>
		</el-container>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import BodyEdit from '../components/BodyEdit.vue'

export default{
	data() {
		return {
			ViewVisible: false,
			page_size_params: {
				page: 1,
				size: 10,
			},
			testCases: '',
			testCase:{
				headers: '',
				request: '',
			},
			interfaces: [],
			testCaseSerarch: {
				title: '',
				interface: '',
				
			},
			count: 1,
			addDialogVisible: false,
			interfaceForm: {
				name: '',
				method: '',
				url: '',
				type: '',
			},
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
			],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	computed:{
		...mapState(['projectInfo']),
	},
	components: {
		BodyEdit
	},
	methods:{
		formatterRequest(row, column, cellValue, index){
			return JSON.stringify(row.request)
		},
		search(){
			this.getTestCases(Object.assign(this.testCaseSerarch, this.page_size_params))
		},
		reset(){
			for(let key in this.testCaseSerarch){
				this.testCaseSerarch[key] = ''
			}
		},
		handleCurrentChange(){
			this.getInterfaces(Object.assign(this.interfaceSerarch, this.page_size_params))
		},
		handleSizeChange(){
			this.getInterfaces(Object.assign(this.interfaceSerarch, this.page_size_params))
		},
		formatterType(row, column, cellValue, index){
			return this.typeEnum[row.type]
		},
		editTestCase(row_data){
			this.$router.push({path: '/project/test/edit', query: {id: row_data.id}})
			
		},
		async updateInterface(){
			this.interfaceForm.project = this.projectInfo.id
			const response = await this.$api.updateInterface(this.interfaceForm.id, this.interfaceForm)
			if(response.status === 200){
				this.getInterfaces(this.page_size_params)
				ElMessage({
				  type: 'success',
				  message: '更新成功',
				})
			}
		},
		async deleteTestCase(id){
			const response = await this.$api.deleteTestCase(id)
			if (response.status === 204){
				this.getTestCases(this.page_size_params)
				ElMessage({
				  type: 'success',
				  message: '删除成功',
				})
			}
		},
		async getTestCases(params){
				params.project = this.projectInfo.id
				const response = await this.$api.getTestCases(params)
			    if (response.status === 200){
					this.testCases = response.data
			    }
		},
		async getInterfaces(){
				const response = await this.$api.getInterfaces({project: this.projectInfo.id})
			    if (response.status === 200){
					this.interfaces = response.data
			    }
		}
	},
	created() {
		this.getTestCases(this.page_size_params)
		// this.getInterfaces()
	}
}
</script>

<style scoped>
	.header .el-input{
		width: 150px;
	}
	.form .el-input{
		width: 300px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	
</style>
