<template>
	<el-container style="background-color: white;">
		<div class='report_detail'>
			<div class="project-info-container">
			    <!-- 基本信息卡片 -->
			    <el-card shadow="never" class="info-card">
			      <div class="card-header">
			        <h2>{{ report_detail.case_name }}性能测试报告</h2>
			      </div>
			      <div class="info-grid">
			        <div class="info-item">
			          <span class="info-label">执行人员</span>
			          <div class="info-content">{{ report_detail.user_name }}</div>
			        </div>
			        <div class="info-item">
			          <span class="info-label">执行环境</span>
			          <div class="info-content">{{ report_detail.env_name }}</div>
			        </div>
					<div class="info-item">
					  <span class="info-label">压测开始时间</span>
					  <div class="info-content">{{ report_detail.start_time }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">压测结束时间</span>
					  <div class="info-content">{{ report_detail.end_time }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">压测持续时间</span>
					  <div class="info-content">{{ report_detail.duration }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">压测状态</span>
					  <div class="info-content"><el-tag  type='success'>{{ report_detail.test_process_name }}</el-tag></div>
					</div>
					<div class="info-item">
					  <span class="info-label">并发用户数</span>
					  <div class="info-content"><el-tag  type='success'>{{ report_detail.max_user }}</el-tag></div>
					</div>
					<div class="info-item">
					  <span class="info-label">每秒启动用户数</span>
					  <div class="info-content"><el-tag  type='success'>{{ report_detail.rate }}</el-tag></div>
					</div>
					<div class="info-item">
					  <span class="info-label">压测CPU使用率</span>
					  <div class="info-content">
						  <el-tag  v-if='report_detail.cpu > 80' type='error'>{{ report_detail.cpu }}%</el-tag>
						  <el-tag  v-else type='success'>{{ report_detail.cpu }}%</el-tag>
					  </div>
					</div>
					<div class="info-item">
					  <span class="info-label">压测占用内存</span>
					  <div class="info-content">
						  <el-tag  v-if='report_detail.cpu > 80' type='error'>{{ report_detail.memory }}M</el-tag>
						  <el-tag  v-else type='success'>{{ report_detail.memory }}M</el-tag>
						</div>
					</div>
			        <div class="info-item full-width">
			          <span class="info-label">关联测试用例</span>
			          <div class="info-content url-content"><el-link type="primary" @click='jumpCase(report_detail.case)'>{{ report_detail.case_name }}</el-link></div>
			        </div>
			      </div>
			    </el-card>
			  </div>
			<!-- <el-card style='margin-bottom: 10px;'>
				<h2 style="margin-top: 0px;">{{ report_detail.case_name }}性能测试报告</h2>
				<el-row>
					 <el-col :span="24">
						   <el-descriptions :column="4" border>
							 <el-descriptions-item min-width="200px" label="执行人员" label-align='center'>{{ report_detail.user_name }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="执行环境" label-align='center'>{{ report_detail.env_name }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="并发用户数" label-align='center'>{{ report_detail.max_user }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="每秒启动用户数" label-align='center'>{{ report_detail.rate }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测CPU使用率" label-align='center'>{{ report_detail.cpu }} %</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测占用内存" label-align='center'>{{ report_detail.memory }} M</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测开始时间" label-align='center'>{{ report_detail.start_time }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测结束时间" label-align='center'>{{ report_detail.end_time }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测持续时间" label-align='center'>{{ report_detail.duration }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="压测状态" label-align='center'>
								<el-tag  type='primary'>{{ report_detail.test_process_name }}</el-tag>
							 </el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="关联用例" label-align='center'>
								 <el-link type="primary" @click='jumpCase(report_detail.case)'>{{ report_detail.case_name }}</el-link>
							 </el-descriptions-item>
							 
						   </el-descriptions>
					 </el-col>
				</el-row>
			</el-card> -->
			<el-card style='margin-bottom: 10px; margin-top: 10px;'>
				<h2 style="margin-top: 0px;">Request Statistics</h2>
				<el-table :data="report_detail.requests_statistics" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="Type" prop="method" min-width="150" align="center"/>
					<el-table-column label="Name" prop="name" min-width="150" align="center"/>
					<el-table-column label="# Requests" prop="num_requests" min-width="150" align="center"/>
					<el-table-column label="# Fails" prop="num_failures" min-width="150" align="center"/>
					<el-table-column label="Average (ms)" prop="avg_response_time" min-width="150" align="center">
						<template #default="scope">
						    {{ scope.row.avg_response_time.toFixed(2) }}
						</template>
					</el-table-column>
					<el-table-column label="Min (ms)" prop="min_response_time"  min-width="150" align="center"/>
					<el-table-column label="Max (ms)" prop="max_response_time"  min-width="150" align="center"/>
					<el-table-column label="Median (ms)" prop="median_response_time"  min-width="150" align="center"/>
					<el-table-column label="Average size (bytes)" prop="avg_content_length"  min-width="200" align="center"/>
					<el-table-column label="RPS" prop="total_rps"  min-width="150" align="center">
						<template #default="scope">
						    {{ scope.row.total_rps.toFixed(2) }}
						</template>
					</el-table-column>
				</el-table>
			</el-card>
			<el-card style='margin-bottom: 10px;'>
				<h2 style="margin-top: 0px;">Response Time Statistics</h2>
				<el-table :data="report_detail.response_time_statistics" class='table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
					<el-table-column label="Method" prop="method" min-width="150" align="center"/>
					<el-table-column label="Name" prop="name" min-width="150" align="center"/>
					<el-table-column label="50%ile (ms)" prop="0.5" min-width="150" align="center"/>
					<el-table-column label="60%ile (ms)" prop="0.6" min-width="150" align="center"/>
					<el-table-column label="70%ile (ms)" prop="0.7" min-width="150" align="center"/>
					<el-table-column label="80%ile (ms)" prop="0.8"  min-width="150" align="center"/>
					<el-table-column label="90%ile (ms)" prop="0.9"  min-width="150" align="center"/>
					<el-table-column label="95%ile (ms)" prop="0.95"  min-width="150" align="center"/>
					<el-table-column label="99%ile (ms)" prop="0.99"  min-width="150" align="center"/>
					<el-table-column label="100%ile (ms)" prop="1.0"  min-width="150" align="center"/>
				</el-table>
			</el-card>
			<el-card style='margin-bottom: 10px;' v-if='report_detail.exceptions_statistics.length !=0'>
				<h2  style="margin-top: 0px;">Exceptions Statistics</h2>
				<el-table  :data="report_detail.exceptions_statistics" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="# occurrences" prop="count" min-width="50" align="center"/>
					<el-table-column label="Message" prop="msg" min-width="150" align="center"/>
					<el-table-column label="Traceback" prop="traceback" min-width="150" align="center"/>
				</el-table>
			</el-card>
			<el-card style='margin-bottom: 10px;' v-if='report_detail.failures_statistics.length !=0'>
				<h2  style="margin-top: 0px;">Failures Statistics</h2>
				<el-table  :data="report_detail.failures_statistics" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="# Failures" prop="occurrences" min-width="50" align="center"/>
					<el-table-column label="Method" prop="method" min-width="100" align="center"/>
					<el-table-column label="Name" prop="name" min-width="150" align="center"/>
					<el-table-column label="Message" prop="error" min-width="150" align="center"/>
				</el-table>
			</el-card>
			<el-card style='margin-bottom: 10px;'>
				<v-chart :option="requestOption" autoresize  style="height: 400px;"/>
			</el-card>
			<el-card style='margin-bottom: 10px;'>
				<v-chart :option="responseOption" autoresize  style="height: 400px;"/>
			</el-card>
			<el-card style='margin-bottom: 10px;'>
				<v-chart :option="userOption" autoresize  style="height: 400px;"/>
			</el-card>
			
		</div>
	</el-container>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import BodyEdit from '../../components/BodyEdit.vue'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import SuiteCondition from '../../components/SuiteCondition.vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts' // 例如引入折线图
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
use([
  CanvasRenderer,
  LineChart, // 注册折线图
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
	},
	components: {
		SuiteCondition,
		BodyEdit,
		'v-chart': VChart
	},
	data() {
		return {
			pollTimer: null,
			requestOption: {
				color: ['#228B22', '#f5222d'], 
				title: {
				  text: 'Total Requests Per Second'
				},
				tooltip: {
				  trigger: 'axis'
				},
				xAxis: {
				  type: 'time',
				  data: []
				},
				yAxis: {
				  type: 'value'
				},
				legend: {
				    show: true, 
				    data: ['RPS', 'Failures/s']
				},
				series: [
				  {
					name: 'RPS',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  },
				  {
					name: 'Failures/s',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  }
				]
			},
			responseOption: {
				color: ['#FF8C00', '#13c2c2', '#1890ff'] ,
				title: {
				  text: 'Response Times (ms)'
				},
				tooltip: {
				  trigger: 'axis'
				},
				xAxis: {
				  type: 'time',
				  data: []
				},
				yAxis: {
				  type: 'value'
				},
				legend: {
				    show: true, 
				    data: ['50th percentile', '95th percentile', 'avg percentile']
				},
				series: [
				  {
					name: '50th percentile',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  },
				  {
					name: '95th percentile',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  },
				  {
					name: 'avg percentile',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  }
				]
			},
			userOption: {
				color: ['#722ed1'],
				title: {
				  text: 'Number of Users'
				},
				tooltip: {
				  trigger: 'axis'
				},
				xAxis: {
				  type: 'time',
				  data: []
				},
				yAxis: {
				  type: 'value'
				},
				legend: {
				    show: true, 
				    data: ['Number of Users']
				},
				series: [
				  {
					name: 'Number of Users',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true
				  },
				]
			},
			activeName: 'log',
			lookLogVisible: false,
			report_detail: {
				exceptions_statistics: [],
				failures_statistics: [],
			},
			stepActive: '',
			logActive: '',
			report_logs: [],
			one_case_log: {},
			editDrawerVisible: false,
			plant_filter: [],
			module_filter: [],
			tag_filter: [],
			modules: [],
			tags: [],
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
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		toCase(row){
			this.$router.push({name: 'caseStepEdit', query: {id: row.case}})
		},
		jumpCase(case_id){
			this.$router.push({path: '/test/caseEdit', query: {id: case_id}})
		},
		filterResult(value, row){
			  // this.getLogs({result: value})
			  return row.result_value === value
		},
		filterTag(value, row){
			for(let tag of row.tag_name){
				if (tag.name === value){
					return true
				}
			}
		},
		filterPlant(value, row){
			  return row.case_plant === value
		},
		filterModule(value, row){
			  return row.case_plant + '_' + row.case_module === value
		},
		filterType(value, row){
			  return row.case_type === value
		},
		formatter_tag(row, column, cellValue, index){
			if (row.tag_name.length !=0){
				var tags = []
				for (var i = 0; i < row.tag_name.length; i++) {  
				  tags[i] = row.tag_name[i].name
				}
				return tags.join('/')
			}else{
				return '-'
			}
			
		},
		view(row){
			this.lookLogVisible = true
			this.one_case_log = {...row}
		},
		handleCurrentChange(){
			this.getReports()
		},
		handleSizeChange(){
			this.getReports()
		},
		search(){
			this.getReports()
		},
		reset(){
			for(let key in this.reportSearch){
				this.reportSearch[key] = ''
			}
		},
		startProgressPoll(reportId) {
			if (this.pollTimer) {
				clearInterval(this.pollTimer);
			}
			console.log(`开始轮询压测进度，报告ID: ${reportId}`);
			this.pollTimer = setInterval(async () => {
				try {
					const response = await this.$api.getLocustReport(reportId);
					
					if (response.status === 200) {
						this.report_detail = { ...response.data.result };
						this.updateChartData(response);
						
						// 检查状态是否变化
						if (this.report_detail.test_process !== 2) {
							this.stopProgressPoll();
							this.$message.success('压测完成！');
						}
					}
				} catch (error) {
					console.error('轮询失败:', error);
					// 继续轮询
				}
			}, 500);
		},
		stopProgressPoll() {
			if (this.pollTimer) {
				clearInterval(this.pollTimer);
				this.pollTimer = null;
				console.log('停止进度轮询');
			}
		},
		updateChartData(response){
			this.report_detail = {...response.data.result}
			this.requestOption.xAxis.data =  [...this.report_detail.history.x_time]
			this.requestOption.series[0].data =  [...this.report_detail.history.y_rps]
			this.requestOption.series[1].data =  [...this.report_detail.history.y_f_rps]
			this.responseOption.xAxis.data =  [...this.report_detail.history.x_time]
			this.responseOption.series[0].data =  [...this.report_detail.history.half_res_time]
			this.responseOption.series[1].data =  [...this.report_detail.history.nine_five_res_time]
			this.responseOption.series[2].data =  [...this.report_detail.history.avg_res_time]
			this.userOption.xAxis.data =  [...this.report_detail.history.x_time]
			this.userOption.series[0].data =  [...this.report_detail.history.user_count]
		},
		async getLocustReport(){
			const response = await this.$api.getLocustReport(this.$route.query.id)
			if (response.status === 200){
				this.updateChartData(response)
				if (this.report_detail.test_process === 2) {
				    this.startProgressPoll(this.$route.query.id);
				} else {
					// 如果不是进行中状态，确保轮询已停止
				    this.stopProgressPoll();
				}
			}
		},
		handleCurrentChange(){
			this.getLogs({})
		},
		handleSizeChange(){
			this.getLogs({})
		},
	},
	created() {
		this.getLocustReport()
	}
}
</script>

<style scoped>
	.report_detail{
		width: 100%;
		height: 100%;
		background-color: white;
		/* background-color: #f5f7fa; */
	}
	.report_detail .card{
		width: 120px;
		height: 120px;
		float: left;
		margin: 25px 7px;
	}
	.report_detail .card :first-child{
		margin-left: 0px;
	}
	/deep/.el-descriptions__label.el-descriptions__cell.is-bordered-label{
		/* background-color: white !important; */
		width: 60px !important;
	}
	.report_detail .el-progress{
		width: 140px;
		/* margin-top: 15px; */
		margin-right: 40px;
	}
	.report_detail .el-progress--line {
	  margin-bottom: 15px;
	  width: 350px;
	}
	.percentage-value {
	  display: block;
	  margin-top: 10px;
	  font-size: 20px;
	}
	.percentage-label {
	  display: block;
	  margin-top: 10px;
	  font-size: 12px;
	}
	.card span{
		font-size: 12px;
	}
	.project-info-container {
	  display: flex;
	  flex-direction: column;
	  gap: 10px;
	}
	
	.info-card {
	  border-radius: 8px;
	  border: 1px solid #ebeef5;
	}
	
	.card-header {
	  display: flex;
	  justify-content: space-between;
	  align-items: center;
	  margin-bottom: 20px;
	  padding-bottom: 12px;
	  border-bottom: 1px solid #f0f0f0;
	}

	.card-header h2 {
	  margin: 0;
	}
	
	.member-count {
	  font-size: 14px;
	  color: #909399;
	}
	
	.info-grid {
	  display: grid;
	  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
	  gap: 10px;
	}
	
	.info-item {
	  display: flex;
	  flex-direction: column;
	  margin-bottom: 10px;
	}
	
	.info-item.full-width {
	  grid-column: 1 / -1;
	}
	
	.info-label {
	  font-size: 14px;
	  color: #909399;
	  margin-bottom: 8px;
	}
	
	.info-content {
	  font-size: 15px;
	  color: #303133;
	  line-height: 1.5;
	}
	
	.url-content {
	  word-break: break-all;
	  background: #f8f9fa;
	  padding: 8px 12px;
	  border-radius: 4px;
	  border-left: 3px solid #409eff;
	}
</style>
