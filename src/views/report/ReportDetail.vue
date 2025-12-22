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
	<el-container style="background-color: white;">
		<div class='report_detail'>
			<div class="project-info-container">
			    <!-- 基本信息卡片 -->
			    <el-card shadow="never" class="info-card">
			      <div class="card-header">
			        <h2>{{ report_base_detail.name }}</h2>
			      </div>
			      <div class="info-grid">
			        <div class="info-item">
			          <span class="info-label">执行人员</span>
			          <div class="info-content">{{ report_base_detail.create_by_name }}</div>
			        </div>
			        <div class="info-item">
			          <span class="info-label">执行环境</span>
			          <div class="info-content">{{ report_base_detail.env_name }}</div>
			        </div>
					<div class="info-item">
					  <span class="info-label">测试开始时间</span>
					  <div class="info-content">{{ report_base_detail.create_time }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">测试结束时间</span>
					  <div class="info-content">{{ report_base_detail.update_time }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">用例总数</span>
					  <div class="info-content" >{{ report_base_detail.all_case_number }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">成功用例数</span>
					  <div class="info-content" >{{ report_base_detail.success_case_number }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">成功率</span>
					  <div class="info-content" >{{ report_base_detail.success_percent }}%</div>
					</div>
					<div class="info-item">
					  <span class="info-label">失败用例数</span>
					  <div class="info-content" >{{ report_base_detail.fail_case_number }}</div>
					</div>
					<div class="info-item">
					  <span class="info-label">错误用例数</span>
					  <div class="info-content" >{{ report_base_detail.error_case_number }}</div>
					</div>
			      </div>
			    </el-card>
			  </div>
			<!-- <el-card style="margin-bottom: 10px;">
				<h2 style="margin-top: 0px;">{{ report_base_detail.name }}</h2>
				<el-row>
					 <el-col :span="24">
						   <el-descriptions :column="4" border>
							 <el-descriptions-item min-width="200px" label="执行人员" label-align='center'>{{ report_base_detail.create_by_name }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="开始时间" label-align='center'>{{ report_base_detail.create_time }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="结束时间" label-align='center'>{{ report_base_detail.update_time }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="执行环境" label-align='center'>{{ report_base_detail.env_name }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="总用例数" label-align='center'>{{ report_base_detail.all_case_number }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="成功用例数" label-align='center'>{{ report_base_detail.success_case_number }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="成功率" label-align='center'>{{ report_base_detail.success_percent }}%</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="失败用例数" label-align='center'>{{ report_base_detail.fail_case_number }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="失败率" label-align='center'>{{ report_base_detail.fail_percent }}%</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="错误用例数" label-align='center'>{{ report_base_detail.error_case_number }}</el-descriptions-item>
							 <el-descriptions-item min-width="200px" label="错误率" label-align='center'>{{ report_base_detail.error_percent }}%</el-descriptions-item>
						   </el-descriptions>
					 </el-col>
				</el-row>
			</el-card> -->
			
			<el-row :gutter="10">
				<el-col :span='6'>
					<el-card style="margin-bottom: 10px; margin-top: 10px;">
						<v-chart :option="testResultOption" autoresize  style="height: 300px; "/>
					</el-card>
				</el-col>
				<el-col :span='18'>
					<el-card style="margin-bottom: 10px; margin-top: 10px;">
						<v-chart :option="historyResultOption" autoresize  style="height: 300px; "/>
					</el-card>
				</el-col>
			</el-row>
			
			<el-card style="margin-bottom: 10px;">
				<h2 style="margin-top: 0px;">用例标签执行结果统计</h2>
				<el-table :max-height='200' :data="tags" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="用例标签"  min-width="100" align="center">
						<template #default="scope">
						  <span>{{ scope.row.name }}</span>
						</template>
					</el-table-column>
					<el-table-column label="用例总数" prop="all_case_number" min-width="80" align="center"/>
					<el-table-column label="成功数" prop="success_number" min-width="80" align="center"/>
					<el-table-column label="失败数" prop="fail_number" min-width="80" align="center"/>
					<el-table-column label="错误数" prop="error_number" min-width="80" align="center"/>
					<el-table-column label='成功率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.success_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
					<el-table-column label='失败率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.fail_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
					<el-table-column label='错误率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.error_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
				</el-table>
			</el-card>
			<el-card style="margin-bottom: 10px;">
				<h2 style="margin-top: 0px;">用例模块执行结果统计</h2>
				<el-table max-height="200" :data="modules" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="模块名称"  min-width="150" align="center">
						<template #default="scope">
						  <span>{{ scope.row.plant_name }}_{{ scope.row.module_name }}</span>
						</template>
					</el-table-column>
					<el-table-column label="用例总数" prop="all_case_number" min-width="80" align="center"/>
					<el-table-column label="成功数" prop="success_number" min-width="80" align="center" />
					<el-table-column label="失败数" prop="fail_number" min-width="80" align="center"/>
					<el-table-column label="错误数" prop="error_number" min-width="80" align="center"/>
					<el-table-column label='成功率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.success_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
					<el-table-column label='失败率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.fail_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
					<el-table-column label='错误率' align="center" min-width="100">
						<template #default="scope">
						  <span>{{ (scope.row.error_number/scope.row.all_case_number*100).toFixed(2) }}%</span>
						</template>
					</el-table-column>
				</el-table>
			</el-card>
			<el-card style="margin-bottom: 10px;">
				<h2 style="margin-top: 0px;">用例执行日志</h2>
				<el-table :data="report_logs.results" class='table' @filter-change='filterChange' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
					<el-table-column label="序号" width="60" type="index"/>
					<el-table-column label="用例名称" prop="case_name" min-width="200" align="center">
							<template #default="scope">
								<el-link :href="`/#/test/caseEdit?id=${scope.row.case}`" type='primary' target="_blank">{{ scope.row.case_name }}</el-link>
							</template>
					</el-table-column>
					<!-- <el-table-column label="用例类型" prop="type_name" min-width="80"  align="center"/> -->
					<el-table-column column-key='tag' label="用例标签" prop="tag_name" min-width="100" :formatter="formatter_tag" :filters='tag_filter'  align="center">
						<template #default="scope">
						  <el-tag v-for="item in scope.row.tag_name"  effect="dark" round>{{ item.name }}</el-tag>
						</template>
					</el-table-column>
					<el-table-column column-key='plant' label="所属平台" prop="case_plant" min-width="100"  :filters='plant_filter'  align="center"/>
					<el-table-column column-key='module' label="所属模块" prop="case_module" min-width="100" :filters='module_filter'  align="center"/>
					<el-table-column label='耗时' align="center" min-width="50">
						<template #default="scope">
						  <span>{{ scope.row.time.toFixed(2) }} 秒</span>
						</template>
					</el-table-column>
					<el-table-column column-key='result' label='执行结果' align="center" min-width="80"  :filters="[{ text: '成功', value: '1' }, { text: '失败', value: '2' }, { text: '错误', value: '3' }]">
						<template #default="scope">
						  <span v-if="scope.row.result_value === '失败'" style="color: #FF0000;">{{ scope.row.result_value}}</span>
						  <span v-if="scope.row.result_value === '错误'" style="color: #FF0000;">{{ scope.row.result_value}}</span>
						  <span v-if="scope.row.result_value === '成功'" style="color: #00FF00;">{{ scope.row.result_value}}</span>
						</template>
					</el-table-column>
					<el-table-column align="center" width="100" label="操作">
						<template #default="scope">
						  <el-tooltip content="查看日志" >
							 <el-button :icon="View" @click="view(scope.row)" style="width: 36px; height: 24px;"></el-button>
						  </el-tooltip>
						  <!-- <el-button :icon="View" size="small" type='primary' @click="view(scope.row)">查看日志</el-button> -->
						</template>
					</el-table-column>
				</el-table>
				<div style="margin: 10px; float: right;">
					<el-pagination
					  v-model:current-page="page_size_params.page"
					  v-model:page-size="page_size_params.size"
					  :page-sizes="[10, 20, 30, 50]"
					  :hide-on-single-page="false"
					  layout="total, sizes, prev, pager, next, jumper"
					  :total="report_logs.count"
					  @size-change="handleSizeChange"
					  @current-change="handleCurrentChange"
					/>
				</div>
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
import { PieChart, LineChart, BarChart } from 'echarts/charts' // 例如引入折线图
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
use([
  CanvasRenderer,
  PieChart, // 注册折线图
  LineChart,
  BarChart,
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
			page_size_params: {
				page: 1,
				size: 10,
			},
			testResultOption: {
				color: ['#52c41a', '#f5222d', '#a8071a'], 
				 title: {
					text: '测试结果分布图',
					left: 'center',
				  },
				  tooltip: {
					trigger: 'item',
					formatter: '{a} <br/>{b} : {c} ({d}%)',
				  },
				  legend: {
					orient: 'vertical',
					left: 'left',
					data: ['成功', '失败', '错误'],
				  },
				  series: [
					{
					  name: '最近测试结果分布图',
					  type: 'pie',
					  radius: '55%',
					  center: ['50%', '60%'],
					  data: [],
					  emphasis: {
						itemStyle: {
						  shadowBlur: 10,
						  shadowOffsetX: 0,
						  shadowColor: 'rgba(0, 0, 0, 0.5)',
						},
					  },
					},
				  ],
			},
			historyResultOption: {
				color: ['#52c41a', '#f5222d', '#a8071a'],
				title: {
				  text: '测试结果趋势图'
				},
				tooltip: {
				  trigger: 'axis'
				},
				xAxis: {
				  type: 'category',
				  boundaryGap : false,
				  data: ['1', '2', '3']
				},
				yAxis: {
				  type: 'value',
				   name: '百分比(%)'
				},
				legend: {
				    show: true, 
				    data: ['成功率', '失败率', '错误率']
				},
				series: [
				  {
					name: '成功率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true,
					areaStyle:{}
				  },
				  {
					name: '失败率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true,
					areaStyle:{}
				  },
				  {
					name: '错误率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					areaStyle:{},
					smooth: true,
				  },
				]
			},
			tmpFilters: {},
			bind_case_data: [],
			activeName: 'log',
			lookLogVisible: false,
			report_base_detail: '',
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
		filterChange(filters){
			this.tmpFilters = {...filters}
			const params = {};
			for (const filter of Object.keys(filters)) {
			    params[filter] = filters[filter].join(',')
			}
			this.getLogs(params)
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
			this.filterChange(this.tmpFilters)
		},
		handleSizeChange(){
			this.filterChange(this.tmpFilters)
		},
		async getReport(){
			const response = await this.$api.getReport(this.$route.query.id)
			if (response.status === 200){
				this.report_base_detail = {...response.data.result}
				this.tag_filter = this.report_base_detail.detail.tag_filter
				this.plant_filter = this.report_base_detail.detail.plant_filter
				this.module_filter = this.report_base_detail.detail.module_filter
				this.modules = this.report_base_detail.modules
				this.tags = this.report_base_detail.tags
				this.testResultOption.series[0].data = [
					{value: this.report_base_detail.success_case_number, name: '成功'},
					{value: this.report_base_detail.fail_case_number, name: '失败'},
					{value: this.report_base_detail.error_case_number, name: '错误'},
					]
				this.historyResultOption.xAxis.data =  [...this.report_base_detail.history.x_data]
				this.historyResultOption.series[0].data = [...this.report_base_detail.history.s_data]
				this.historyResultOption.series[1].data = [...this.report_base_detail.history.f_data]
				this.historyResultOption.series[2].data = [...this.report_base_detail.history.e_data]
			}
		},
		async getLogs(params){
			const searchLog = Object.assign({report: this.$route.query.id}, params)
			const response = await this.$api.getCaseLogs(Object.assign(searchLog, this.page_size_params))
			if (response.status === 200){
				this.report_logs = response.data
			}else if(response.status === 404){
				
			}
		},
	},
	created() {
		this.getReport()
		this.getLogs({})
		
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
	  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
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
