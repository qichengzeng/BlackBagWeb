<template>
	<el-drawer v-model="lookLogVisible"  direction="rtl" :show-close='true' size="calc(100vw)" destroy-on-close>
		<template #header="{ close, titleId, titleClass }">
			  <h4>{{ this.one_case_log.case_name}}</h4>
		</template>
		<div>
			<el-collapse v-model="caseActive" accordion>
			   <el-collapse-item :name='case_index'>
				   <template #title>
				       <el-text v-if="one_case_log.result_value === '成功'" type="success">【用例执行人: {{ one_case_log.create_by_name }}】【用例执行环境: {{ one_case_log.env_name }}】【用例花费时间: {{one_case_log.time.toFixed(2)}}秒】【用例执行结果: {{one_case_log.result_value}}】</el-text>
				       <el-text v-if="one_case_log.result_value === '失败'" type="danger">【用例执行人: {{ one_case_log.create_by_name }}】 【用例执行环境: {{ one_case_log.env_name }}】【用例花费时间: {{one_case_log.time.toFixed(2)}}秒】【用例执行结果: {{one_case_log.result_value}}】</el-text>
				       <el-text v-if="one_case_log.result_value === '错误'" type="danger">【用例执行人: {{ one_case_log.create_by_name }}】 【用例执行环境: {{ one_case_log.env_name }}】【用例花费时间: {{one_case_log.time.toFixed(2)}}秒】【用例执行结果: {{one_case_log.result_value}}】</el-text>
				   </template>
				   <template v-for="(step_log, step_index) in one_case_log.logs" :key='step_index'>
					   <el-collapse v-model="stepActive" accordion>
					        <el-collapse-item :name='step_index'>
							   <template #title>
								   <el-text type="success">【{{ step_log.step_desc }}】</el-text>
							   </template>
							   <template v-for="(log_info, log_index) in step_log.logs" :key='log_index'>
								   <el-collapse v-model="logActive" accordion>
									  <el-collapse-item :title="log_info.title" :name='log_info.title'>
										  <template #title>
											   <el-text v-if="log_info.title.includes('【INFO】')" type="success">{{ log_info.title }}</el-text>
											   <el-text v-if="log_info.title.includes('【ERROR】')" type="danger">{{ log_info.title }}</el-text>
											   <el-image v-if='log_info.hasOwnProperty("uri")'
											        style="width: 30px; height: 30px; f"
											        :src="log_info.uri"
											        :zoom-rate="1.2"
											        :max-scale="7"
											        :min-scale="0.2"
											        :preview-src-list="[log_info.uri]"
											        :initial-index="4"
											        fit="cover"
											      />
										  </template>
										  <BodyEdit :bind_case_data='bind_case_data' v-model='one_case_log.logs[step_index].logs[log_index].value'></BodyEdit>
									  </el-collapse-item>
								   </el-collapse>
							   </template>
							</el-collapse-item>
						</el-collapse>
					</template>
			   </el-collapse-item>
			</el-collapse>
		</div>
	</el-drawer>
	<div class="report">
		<el-card style="margin-bottom: 10px;">
			<el-form :model="logSearch" class='searchForm' label-width="80px">
					  <el-row :gutter='20'>
					  	<el-col :span='6'>
					  		<el-form-item label="用例名称">
					  			<el-input v-model="logSearch.case_name" placeholder="请输入用例名称" clearable/>
					  		</el-form-item>
					  	</el-col>
					  	<el-col :span='6'>
					  		<el-form-item label="执行结果">
					  			<el-select v-model="logSearch.result" placeholder="请选择执行结果" clearable>
					  				<el-option v-for="test_result in test_results" :label='test_result.name' :value="test_result.value" />
					  			</el-select>
					  		</el-form-item>
					  	</el-col>
					  	<el-col :span='6'>
					  		<el-form-item label="执行环境">
					  			<el-select v-model="logSearch.env" placeholder="请选择执行环境" clearable filterable>
					  				<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
					  			</el-select>
					  		</el-form-item>
					  	</el-col>
						<el-col :span='6'>
							<el-form-item label="执行人">
								<el-select v-model="logSearch.create_by" placeholder="请选择执行人" clearable filterable>
									<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
								</el-select>
							</el-form-item>
						</el-col>
					    <div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					  		<el-button @click="reset">重置</el-button>
					  		<el-button type="primary" @click="search">查询</el-button>
					    </div>
					  </el-row>
			</el-form>
		</el-card>
		<el-card>
			<div style="background-color: white; padding-bottom: 10px;">
			   <el-table :max-height='550' :data="log_list.results"   class='table' :show-overflow-tooltip='true'  >
					<el-table-column label="序号" width="60" type="index" align="center"/>
					<el-table-column label="用例名称" prop="case_name"  align="center" min-width='100'>
							<template #default="scope">
								<el-link :href="`/#/test/caseEdit?id=${scope.row.case}`" type='primary' target="_blank">{{ scope.row.case_name }}</el-link>
							</template>
					</el-table-column>
					<el-table-column  label="关联报告" prop="report_name" min-width='100'  align="center">
						<template #default="scope">
							<el-link v-if='!(scope.row.report === null)' :href="`/#/test/listView?id=${scope.row.report}`" type='primary' target="_blank">{{ scope.row.report_name }}</el-link>
							<span v-else>-</span>
						</template>
					</el-table-column>
					<el-table-column label='测试耗时' align="center" width='100'>
						<template #default="scope">
						  <span>{{ scope.row.time.toFixed(2) }} 秒</span>
						</template>
					</el-table-column>
					<el-table-column label='执行结果' width='100' align="center" >
						<template #default="scope">
						  <span v-if="scope.row.result_value === '失败'" style="color: #FF0000;">{{ scope.row.result_value}}</span>
						  <span v-if="scope.row.result_value === '错误'" style="color: #FF0000;">{{ scope.row.result_value}}</span>
						  <span v-if="scope.row.result_value === '成功'" style="color: #00FF00;">{{ scope.row.result_value}}</span>
						</template>
					</el-table-column>
					<el-table-column  label="所属平台" prop="case_plant"  width='150'  align="center"/>
					<el-table-column  label="所属模块" prop="case_module"  width='150' align="center"/>
					
					<el-table-column label="执行人" prop="create_by_name" width='100'  align="center"/>
					<el-table-column label="执行环境" prop="env_name" width='100' align="center"/>
					<el-table-column label="测试开始时间" prop="create_time" sortable width='180' align="center"/>
					<el-table-column label="测试结束时间" prop="update_time" sortable width='180' align="center"/>
					
					<el-table-column align="center" :width='calcMinWidth' label="操作" fixed="right">
						<template #default="scope">
						  <el-tooltip content="查看日志" >
							  <el-button type="success" v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="view(scope.row)"></el-button>
						  </el-tooltip>
						  <el-tooltip content="删除日志">
							<el-button type="danger" v-if="permission.has_delete_permission" @click="deleteCaseLog(scope.row.id)" style="width: 36px; height: 24px;" :icon="Delete"></el-button>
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
				  :total="log_list.count"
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
import BodyEdit from '../../components/BodyEdit.vue'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import SuiteCondition from '../../components/SuiteCondition.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  // if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 75);
		}
	},
	components: {
		SuiteCondition,
		BodyEdit
	},
	data() {
		return {
			lookLogVisible: false,
			permission: {},
			test_results: [
				{name: '成功', value: 1},
				{name: '失败', value: 2},
				{name: '错误', value: 3},
			],
			env_list: [],
			user_list: [],
			suite_list: [],
			logSearch:{
				name: '',
				create_by: '',
				env: '',
				suite: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			isAdd: true,
			editDialogVisible: false,
			log_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			runSuiteForm: {
				env_id: '',
				suite_id: '',
			},
			one_case_log: {},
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
			this.getCaseLogs()
		},
		viewReportDetail(id){
			this.$router.push({name: 'reportViewDetail', query: {id: id}})
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getCaseLogs()
		},
		search(){
			this.getCaseLogs()
		},
		reset(){
			for(let key in this.logSearch){
				this.logSearch[key] = ''
			}
		},
		async deleteCaseLog(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteCaseLog(id)
				  if (response.status === 204){
					 this.getCaseLogs()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		view(row){
			this.lookLogVisible = true
			this.one_case_log = {...row}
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
		async getCaseLogs(){
			this.logSearch.project = this.projectInfo.id
			const response = await this.$api.getCaseLogs(Object.assign(this.logSearch, this.page_size_params))
			if (response.status === 200){
				this.log_list = {...response.data}
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getSuites(params){
			const response = await this.$api.getSuites({project: this.projectInfo.id})
			if (response.status === 200){
				this.suite_list = {...response.data}
			}
		}
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getCaseLogs()
		this.getEnvs()
		
	}
}
</script>

<style scoped>
	::v-deep .el-card__body{
		padding: 0px;
	}
	.report{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.report .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.report .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.report .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-top: 50px;
		margin-right: 50px;
		margin-left: 20px;
		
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
	/* ::v-deep .searchForm .el-form-item__label{
		border-top: 1px solid #dcdfe6;
		border-left: 1px solid #dcdfe6;
		border-bottom: 1px solid #dcdfe6;
		border-radius: 3px;
		align-items: center;
		background-color: var(--el-fill-color-light);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
	} */
</style>
