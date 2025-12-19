<template>
	<div class="report">
		<el-card style='margin-bottom: 10px;'>
			<el-form  :model="reportSearch"  class='searchForm'>
					<el-row :gutter='20'>
						<el-col :span='6'>
							<el-form-item label="用例名称">
								<el-input v-model="reportSearch.case_name" placeholder="请输入用例名称" clearable/>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="执行环境">
								<el-select v-model="reportSearch.env" placeholder="请选择执行环境" clearable filterable>
									<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
						<el-col :span='6'>
							<el-form-item label="执行人">
								<el-select v-model="reportSearch.user" placeholder="请选择执行人" clearable filterable>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
					  <div style="margin-left: auto; margin-right: 20px;">
							<el-button @click="reset">重置</el-button>
							<el-button type="primary" @click="search">查询</el-button>
					  </div>
					</el-row>
			</el-form>	  
		</el-card>
		<el-card style='margin-bottom: 10px;'>
			<div style="background-color: white; padding-bottom: 10px;">
					   <el-table :max-height='550' :data="report_list.results" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					   		<el-table-column label="序号" width="60" type="index" align="center"/>
					   		<el-table-column label="用例名称" prop="name" min-width="200" align="center">
					   			<template #default="scope">
					   				<el-link :href="`/#/test/caseEdit?id=${scope.row.case}`" type='primary'>{{ scope.row.case_name }}</el-link>
					   			</template>
					   		</el-table-column>
							<el-table-column label="压测状态" prop="test_process_name" width="100" align="center">
								<template #default="scope">
									<el-tag v-if='scope.row.test_process === 2' type='primary'  effect='dark'>{{ scope.row.test_process_name }}</el-tag>
									<el-tag v-else type='success'  effect='dark'>{{ scope.row.test_process_name }}</el-tag>
								</template>
							</el-table-column>
					   		<el-table-column label="执行环境" prop="env_name" width="120" align="center"/>
					   		<el-table-column label="执行人" prop="user_name" width="150" align="center"/>
					   		<el-table-column label="并发用户数" prop="max_user" width="100" align="center"/>
					   		<el-table-column label="每秒启动用户数" prop="rate" width="150" align="center"/>
					   		<!-- <el-table-column label="CPU使用率(%)" prop="cpu" width="120" align="center"/>
					   		<el-table-column label="占用内存(M)" prop="memory" width="120" align="center"/> -->
					   		<el-table-column label="压测持续时间" prop="duration"  min-width="150" align="center"/>
					   		<el-table-column label="测试开始时间" prop="start_time"  width="170" align="center"/>
					   		<el-table-column label="测试结束时间" prop="end_time"  width="170" align="center"/>
					   		<el-table-column align="center" :width='calcMinWidth' label="操作" >
					   			<template #default="scope">
					   			  <el-tooltip content="查看报告">
					   			  	 <el-button type="success" v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="viewLocustDetail(scope.row.id)"></el-button>
					   			  </el-tooltip>
					   			  <el-tooltip content="删除报告">
					   			  	<el-button type="danger" v-if="permission.has_delete_permission" @click="deleteReport(scope.row.id)" style="width: 36px; height: 24px;":icon="Delete"></el-button>
					   			  </el-tooltip>
					   			</template>
					   		</el-table-column>
					   </el-table>
					   <div style="margin: 10px;float: right; padding-top: 10px;">
					   	<el-pagination
					   	  v-model:current-page="page_size_params.page"
					   	  v-model:page-size="page_size_params.size"
					   	  :page-sizes="[10, 20, 30, 50]"
					   	  :hide-on-single-page="false"
					   	  layout="total, sizes, prev, pager, next, jumper"
					   	  :total="report_list.count"
					   	  @size-change="handleSizeChange"
					   	  @current-change="handleCurrentChange"
					   	/>
					   </div>
			</div>
				  	  
		</el-card>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import SuiteCondition from '../../components/SuiteCondition.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	components: {
		SuiteCondition
	},
	data() {
		return {
			permission: {},
			env_list: [],
			user_list: [],
			reportSearch:{
				case_name: '',
				env: '',
				user: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			isAdd: true,
			editDialogVisible: false,
			report_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			runSuiteForm: {
				env_id: '',
				suite_id: '',
			},
			SuiteSave:{
				project: '',
				name: '',
				conditions: [],
			},
			role_names: [],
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
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getLocustReports()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getLocustReports()
		},
		search(){
			this.getLocustReports()
		},
		reset(){
			for(let key in this.reportSearch){
				this.reportSearch[key] = ''
			}
		},
		viewLocustDetail(id){
			this.$router.push({name: 'locustDetail', query: {id: id}})
		},
		async deleteReport(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteLocustReport(id)
				  if (response.status === 204){
					 this.getLocustReports()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async createSuite(){
			this.SuiteSave.project = this.projectInfo.id
			const response = await this.$api.createSuite(this.SuiteSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getSuites()
			}
		},
		async updateSuite(){
			this.SuiteSave.project = this.projectInfo.id
			const response = await this.$api.updateSuite(this.SuiteSave.id, this.SuiteSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getSuites()
			}
		},
		async deleteSuite(id){
			const response = await this.$api.deleteSuite(id)
			if (response.status === 204){
				this.getSuites()
			}
		},
		async getSuite(id){
			const response = await this.$api.getSuite(id)
			if (response.status === 200){
				this.SuiteSave = {...response.data.result}
			}
		},
		async getLocustReports(){
			this.reportSearch.project = this.projectInfo.id
			const response = await this.$api.getLocustReports(Object.assign(this.reportSearch, this.page_size_params))
			if (response.status === 200){
				this.report_list = {...response.data}
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		}
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getLocustReports()
		this.getEnvs()
	}
}
</script>

<style scoped>
	.report{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.report .searchForm{
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.report .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.report .table{
		background-color: white;
		flex: 1;
		margin-top: 50px;
		margin-right: 50px;
		margin-left: 20px;
	}
	::v-deep .el-card__body{
			padding: 0px;
	}
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	/deep/ .dialog .el-input__wrapper{
		width: 270px;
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
